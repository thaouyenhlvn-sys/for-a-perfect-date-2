import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
export async function middleware(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.next(); // Demo Mode: no auth gate
  let res = NextResponse.next({ request: req });
  const sb = createServerClient(url, key, { cookies: {
    getAll: () => req.cookies.getAll(),
    setAll: (l) => { l.forEach(({ name, value, options }) => res.cookies.set(name, value, options)); },
  } });
  const { data: { user } } = await sb.auth.getUser();
  const p = req.nextUrl.pathname;
  const isPrivate = p.startsWith("/dashboard") || p.startsWith("/onboarding");
  if (!user && isPrivate) return NextResponse.redirect(new URL("/login", req.url));
  if (user && p === "/login") return NextResponse.redirect(new URL("/dashboard", req.url));
  return res;
}
export const config = { matcher: ["/((?!_next|favicon.ico).*)"] };

import "./globals.css";
import type { Metadata } from "next";
import DemoBanner from "@/components/DemoBanner";
import { getLocale } from "@/lib/i18n";
export const metadata: Metadata = { title: "For a Perfect Date" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang={getLocale()}><body><DemoBanner /><main className="mx-auto max-w-xl p-6">{children}</main></body></html>);
}

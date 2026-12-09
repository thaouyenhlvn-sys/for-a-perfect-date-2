import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: { extend: { colors: { ink: "#2B2433", plum: "#6B2D5C", rose: "#E4A5A0", paper: "#FBF7F4", moss: "#4F6F52" }, fontFamily: { display: ["Fraunces","Georgia","serif"], sans: ["Inter","system-ui","sans-serif"] } } },
  plugins: [],
} satisfies Config;

import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Jost hospedada no projeto (OFL 1.1): sem requisição ao Google Fonts (LGPD).
const jost = localFont({
  src: [
    { path: "../fonts/jost-latin-300-normal.woff2", weight: "300", style: "normal" },
    { path: "../fonts/jost-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/jost-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-jost",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Durva Véus", template: "%s | Durva Véus" },
  description: "Véus para missa, noivas, primeira comunhão e infantil. Entregamos em todo o Brasil.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={jost.variable}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}

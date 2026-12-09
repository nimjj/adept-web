import type { Metadata } from "next";
import { Inter, Syne, Outfit } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ScrollToTop from "@/components/ScrollToTop";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const syne = Syne({ variable: "--font-syne", subsets: ["latin"], display: "swap" });
const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://adept-tech.us"),
  title: "Adept Technologies – Helping Businesses Grow with Enterprise Digital Solutions",
  description: "Adept Technologies helps businesses grow with enterprise digital solutions: resilient automation, AI orchestration, cloud engineering and strategic execution.",
  openGraph: { siteName: "Adept Technologies", type: "website", locale: "en_US" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${syne.variable} ${outfit.variable}`}>
      <body id="top">
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <ScrollToTop />
      </body>
    </html>
  );
}

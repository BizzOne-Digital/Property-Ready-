import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { business, siteUrl } from "@/lib/site";
import "./globals.css";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-cormorant", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${business.name} | Residential & Commercial Cleaning in Mississauga`, template: `%s | ${business.name}` },
  description:
    "Professional residential and commercial cleaning in Mississauga, Brampton, Oakville, Etobicoke and the GTA. Move-in and move-out, Airbnb turnovers, deep cleaning, office and carpet cleaning.",
  applicationName: business.name,
  formatDetection: { telephone: false },
  openGraph: { type: "website", locale: "en_CA", siteName: business.name },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0f2247", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA" className={`${cormorant.variable} ${manrope.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}

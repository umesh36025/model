import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "PropBazaar — India's Trusted Real Estate Marketplace",
  description: "Buy, sell, or rent properties across India. Verified listings, zero brokerage options, and expert guidance.",
  keywords: "real estate, property, buy, sell, rent, India, apartments, villas, plots",
  openGraph: {
    title: "PropBazaar — India's Trusted Real Estate Marketplace",
    description: "Find your dream property across India",
    type: "website",
    locale: "en_IN",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

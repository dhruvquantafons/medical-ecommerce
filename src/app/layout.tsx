import type { Metadata } from "next";
import { Figtree, Manrope } from "next/font/google";
import { site } from "@/config/site";
import { THEME_SCRIPT } from "@/lib/theme";
import { ToastViewport } from "@/components/ui/Toast";
import "./globals.css";

// One typeface for the store and the company pages.
const sans = Manrope({ variable: "--font-brand", subsets: ["latin"] });
// The brand name only (footer wordmark); the logo itself is drawn as outlines.
const wordmark = Figtree({ variable: "--font-wordmark", subsets: ["latin"], weight: "600", preload: false });

// Pages read live prices, stock, orders and sessions from the database on every request.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: `${site.name}: ${site.tagline}`, template: `%s | ${site.name}` },
  description: "Order medicines, healthcare products and wellness essentials online with fast home delivery.",
  verification: {
    google: "Uag1uxNiJiohtsYXj4921KPrncG8g2zMQ0PO2yZfoJk",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${wordmark.variable} h-full scroll-smooth antialiased`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Sets data-theme before first paint, hence suppressHydrationWarning above. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        {children}
        <ToastViewport />
      </body>
    </html>
  );
}

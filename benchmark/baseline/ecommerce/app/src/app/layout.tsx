import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: { default: "Spare — Skincare for sensitive skin", template: "%s · Spare" },
  description:
    "Small-batch, fragrance-free skincare for sensitive and eczema-prone skin. Short ingredient lists, every one explained.",
};

export const viewport: Viewport = {
  themeColor: "#f3f6f6",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US">
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <CartProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}

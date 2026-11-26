import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chairside — Fewer no-shows for independent dental offices",
  description:
    "Online booking that syncs with your calendar, automatic text and email reminders, and a waitlist that fills cancelled slots. $79/month per location. 14-day free trial, no setup fee.",
};

export const viewport: Viewport = {
  themeColor: "#f7f3ec",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}

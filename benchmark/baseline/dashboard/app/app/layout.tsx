import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Orders · Roastery Ops", template: "%s · Roastery Ops" },
  description: "Internal order management for the wholesale team.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#1f1a17" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <header className="topbar">
          <Link href="/orders" className="brand" aria-label="Roastery Ops home">
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              <ellipse cx="12" cy="12" rx="7" ry="10" transform="rotate(30 12 12)" fill="currentColor" />
              <path d="M8.5 4.5c3 3.5 3.5 10 -1 15" stroke="var(--topbar)" strokeWidth="1.6" fill="none" transform="rotate(30 12 12)" />
            </svg>
            <span>Roastery Ops</span>
          </Link>
          <nav className="topnav" aria-label="Main">
            <Link href="/orders" aria-current="page">Orders</Link>
          </nav>
          <div className="topbar-right">
            <span className="env-tag" title="Running on mock data until the API is connected">Mock data</span>
            <span className="avatar" aria-label="Signed in as Dana">DA</span>
          </div>
        </header>
        <main id="main">{children}</main>
      </body>
    </html>
  );
}

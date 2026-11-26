import type { Metadata } from 'next';
// Order matters: tokens first, then global styles that consume them.
import '@/styles/tokens/tokens.css';
import './globals.scss';

export const metadata: Metadata = {
  title: 'Studio Starter',
  description: 'Next.js + SCSS + Radix starter with token, screenshot and gate tooling.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

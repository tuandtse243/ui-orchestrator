import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <p className="logo logo-footer">spare</p>
          <p className="muted small">
            Small-batch skincare for sensitive and reactive skin. Made by two people in our own studio.
          </p>
        </div>
        <div>
          <h2 className="eyebrow">Shop</h2>
          <ul className="footer-list">
            <li><Link href="/products/low-foam-cleanser">Cleanser</Link></li>
            <li><Link href="/products/plain-toner">Toner</Link></li>
            <li><Link href="/products/niacinamide-4-serum">Serums</Link></li>
            <li><Link href="/products/barrier-moisturizer">Moisturizer</Link></li>
            <li><Link href="/products/rescue-balm">Balm</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="eyebrow">Help</h2>
          <ul className="footer-list">
            <li><Link href="/#shipping">Shipping &amp; returns</Link></li>
            <li><Link href="/#philosophy">How we formulate</Link></li>
          </ul>
        </div>
      </div>
      <div className="wrap footer-base small muted">
        <span>© {new Date().getFullYear()} Spare Skincare</span>
        <span>Cosmetic products. Not intended to diagnose or treat any condition.</span>
      </div>
    </footer>
  );
}

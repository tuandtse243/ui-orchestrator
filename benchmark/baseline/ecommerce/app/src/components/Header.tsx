"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/products";

export function Header() {
  const { count } = useCart();
  return (
    <header className="site-header">
      <p className="announce">
        Free shipping on orders over ${FREE_SHIPPING_THRESHOLD} to the US &amp; Canada
      </p>
      <div className="nav wrap">
        <Link href="/" className="logo" aria-label="Spare, home">
          <span className="logo-mark" aria-hidden="true">
            <span />
          </span>
          spare
        </Link>
        <nav aria-label="Main" className="nav-links">
          <Link href="/#products">Shop</Link>
          <Link href="/#philosophy">Ingredients</Link>
          <Link href="/#shipping">Shipping</Link>
        </nav>
        <Link href="/#products" className="cart-link" aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 8h14l-1.2 11.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8Z" stroke="currentColor" strokeWidth="1.7" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="1.7" />
          </svg>
          <span className="cart-label">Cart</span>
          <span className="cart-count" data-empty={count === 0}>{count}</span>
        </Link>
      </div>
    </header>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { addToCartRequest } from "@/lib/cart";
import { FREE_SHIPPING_THRESHOLD, formatPrice, type Product } from "@/lib/products";
import { useCart } from "./CartProvider";

export type AddState = "idle" | "loading" | "added" | "error";

export function AddToCart({
  product,
  initialState = "idle",
  simulateError = false,
}: {
  product: Product;
  initialState?: "idle" | "added" | "error";
  simulateError?: boolean;
}) {
  const { addLine, count, subtotal } = useCart();
  const [qty, setQty] = useState(1);
  const [state, setState] = useState<AddState>(initialState);
  const [failNext, setFailNext] = useState(simulateError);
  const [lastQty, setLastQty] = useState(1);
  const seeded = useRef(false);

  // Demo states: make the cart reflect a successful add when the page is opened in that state.
  useEffect(() => {
    if (initialState === "added" && !seeded.current) {
      seeded.current = true;
      addLine(product.slug, 1);
    }
  }, [initialState, addLine, product.slug]);

  if (!product.inStock) {
    return <SoldOut product={product} />;
  }

  async function handleAdd() {
    setState("loading");
    try {
      await addToCartRequest(product.slug, qty, { simulateError: failNext });
      addLine(product.slug, qty);
      setLastQty(qty);
      setState("added");
    } catch {
      setState("error");
      setFailNext(false); // retry succeeds in the demo
    }
  }

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const loading = state === "loading";

  return (
    <div className="atc">
      <div className="atc-row">
        <div className="qty" role="group" aria-label="Quantity">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1 || loading} aria-label="Decrease quantity">
            −
          </button>
          <output aria-live="polite" className="mono">{qty}</output>
          <button type="button" onClick={() => setQty((q) => Math.min(10, q + 1))} disabled={qty >= 10 || loading} aria-label="Increase quantity">
            +
          </button>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-block atc-btn"
          onClick={handleAdd}
          disabled={loading}
          aria-busy={loading}
          data-state={state}
        >
          {loading ? (
            <>
              <span className="spinner" aria-hidden="true" /> Adding…
            </>
          ) : state === "added" ? (
            <>Add another · {formatPrice(product.price * qty)}</>
          ) : (
            <>Add to cart · {formatPrice(product.price * qty)}</>
          )}
        </button>
      </div>

      <div aria-live="polite" role="status" className="atc-live">
        {state === "added" && (
          <div className="notice notice-success">
            <div className="notice-head">
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="10" cy="10" r="9" fill="currentColor" />
                <path d="m6 10.2 2.6 2.6L14 7.4" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p>
                <strong>Added to your cart.</strong> {lastQty} × {product.name}, {product.sizeMl} ml
              </p>
            </div>
            <div className="ship-progress">
              <div className="bar" aria-hidden="true">
                <span style={{ width: `${progress}%` }} />
              </div>
              <p className="small">
                {remaining > 0 ? (
                  <>
                    You&rsquo;re <strong>{formatPrice(remaining)}</strong> away from free shipping.
                  </>
                ) : (
                  <>Your order ships free.</>
                )}{" "}
                <span className="muted">
                  Cart: {count} item{count === 1 ? "" : "s"} · {formatPrice(subtotal)}
                </span>
              </p>
            </div>
            <div className="notice-actions">
              <Link href="/#products" className="btn btn-dark btn-sm">View cart &amp; check out</Link>
              <Link href="/#products" className="btn btn-ghost btn-sm">Keep shopping</Link>
            </div>
          </div>
        )}
      </div>

      <div role="alert" className="atc-live">
        {state === "error" && (
          <div className="notice notice-error">
            <div className="notice-head">
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="10" cy="10" r="9" fill="currentColor" />
                <path d="M10 5.5v5.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
                <circle cx="10" cy="14.3" r="1.2" fill="#fff" />
              </svg>
              <p>
                <strong>We couldn&rsquo;t add this to your cart.</strong> Nothing was charged and your cart
                hasn&rsquo;t changed. Check your connection and try again.
              </p>
            </div>
            <div className="notice-actions">
              <button type="button" className="btn btn-dark btn-sm" onClick={handleAdd}>
                Try again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SoldOut({ product }: { product: Product }) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");

  return (
    <div className="atc atc-oos">
      <button type="button" className="btn btn-block btn-disabled" disabled aria-describedby="oos-note">
        Sold out
      </button>
      <p id="oos-note" className="oos-note">
        <span className="dot" aria-hidden="true" />
        {product.restockNote ?? "This batch has sold out."}
      </p>

      {done ? (
        <p className="notice notice-success small" role="status">
          We&rsquo;ll email <strong>{email}</strong> once when it&rsquo;s back. Nothing else.
        </p>
      ) : (
        <form
          className="notify"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (!/^\S+@\S+\.\S+$/.test(email)) {
              setErr("Enter an email address like name@example.com.");
              return;
            }
            setErr("");
            setDone(true);
          }}
        >
          <label htmlFor="notify-email" className="notify-label">
            Get one email when it&rsquo;s back in stock
          </label>
          <div className="notify-row">
            <input
              id="notify-email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!err}
              aria-describedby={err ? "notify-err" : undefined}
            />
            <button type="submit" className="btn btn-dark">Notify me</button>
          </div>
          {err && (
            <p id="notify-err" className="field-error small">
              {err}
            </p>
          )}
        </form>
      )}
    </div>
  );
}

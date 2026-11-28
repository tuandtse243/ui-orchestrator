"use client";

import { useState } from "react";
import type { Product } from "@/lib/products";
import { ProductVisual, type VisualVariant } from "./ProductVisual";

const SHOTS: { variant: VisualVariant; label: string }[] = [
  { variant: "front", label: "Front" },
  { variant: "back", label: "Label" },
  { variant: "texture", label: "Texture" },
  { variant: "lifestyle", label: "In use" },
];

export function Gallery({ product }: { product: Product }) {
  const [active, setActive] = useState(0);
  const shot = SHOTS[active];

  return (
    <div className="gallery">
      <div className="gallery-main" data-variant={shot.variant}>
        <ProductVisual product={product} variant={shot.variant} className="gallery-img" />
        <span className="gallery-index mono small" aria-hidden="true">
          {active + 1}/{SHOTS.length}
        </span>
        {!product.inStock && <span className="tag tag-oos gallery-tag">Sold out</span>}
      </div>
      <div className="gallery-thumbs" role="group" aria-label="Product images">
        {SHOTS.map((s, i) => (
          <button
            key={s.variant}
            type="button"
            className="thumb"
            aria-pressed={i === active}
            aria-label={`Show image ${i + 1}: ${s.label}`}
            onClick={() => setActive(i)}
          >
            <ProductVisual product={product} variant={s.variant} className="thumb-img" />
            <span className="thumb-label small">{s.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

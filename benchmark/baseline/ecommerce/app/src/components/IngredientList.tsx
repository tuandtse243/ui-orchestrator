"use client";

import { useState } from "react";
import type { Product } from "@/lib/products";

export function IngredientList({ product }: { product: Product }) {
  const [view, setView] = useState<"explained" | "label">("explained");
  const n = product.ingredients.length;

  return (
    <div className="ingredients">
      <div className="ing-toolbar">
        <p className="ing-count">
          <span className="mono">{n}</span> ingredients, listed from highest to lowest amount.
        </p>
        <div className="seg" role="tablist" aria-label="Ingredient list view">
          <button
            role="tab"
            type="button"
            aria-selected={view === "explained"}
            aria-controls="ing-panel"
            onClick={() => setView("explained")}
          >
            Explained
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={view === "label"}
            aria-controls="ing-panel"
            onClick={() => setView("label")}
          >
            As on label (INCI)
          </button>
        </div>
      </div>

      <div id="ing-panel" role="tabpanel">
        {view === "explained" ? (
          <ol className="ing-table">
            <li className="ing-row ing-head" aria-hidden="true">
              <span>#</span>
              <span>Ingredient</span>
              <span>What it does</span>
            </li>
            {product.ingredients.map((ing, i) => (
              <li key={ing.inci} className="ing-row">
                <span className="mono ing-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="ing-name">
                  <strong>{ing.plain}</strong>
                  <span className="mono ing-inci">{ing.inci}</span>
                </span>
                <span className="ing-role">{ing.role}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="ing-raw mono">{product.ingredients.map((i) => i.inci).join(", ")}.</p>
        )}
      </div>
    </div>
  );
}

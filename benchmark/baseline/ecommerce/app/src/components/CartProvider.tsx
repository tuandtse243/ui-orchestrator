"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { getProduct } from "@/lib/products";

type Line = { slug: string; quantity: number };

type CartCtx = {
  lines: Line[];
  count: number;
  subtotal: number;
  addLine: (slug: string, quantity: number) => void;
};

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);

  const addLine = useCallback((slug: string, quantity: number) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.slug === slug);
      if (existing) {
        return prev.map((l) => (l.slug === slug ? { ...l, quantity: l.quantity + quantity } : l));
      }
      return [...prev, { slug, quantity }];
    });
  }, []);

  const value = useMemo(() => {
    const count = lines.reduce((s, l) => s + l.quantity, 0);
    const subtotal = lines.reduce((s, l) => s + (getProduct(l.slug)?.price ?? 0) * l.quantity, 0);
    return { lines, count, subtotal, addLine };
  }, [lines, addLine]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}

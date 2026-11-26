import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ALL_SKIN_TYPES,
  FREE_SHIPPING_THRESHOLD,
  formatPrice,
  getProduct,
  products,
} from "@/lib/products";
import { Gallery } from "@/components/Gallery";
import { AddToCart } from "@/components/AddToCart";
import { IngredientList } from "@/components/IngredientList";
import { ProductCard } from "@/components/ProductCard";

type Params = Promise<{ slug: string }>;
type Search = Promise<{ [key: string]: string | string[] | undefined }>;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  return { title: product.name, description: product.tagline };
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const product = getProduct(slug);
  if (!product) notFound();

  // Demo/QA hooks: ?state=added | ?state=error preview the result states,
  // ?simulate=error makes the next real "Add to cart" click fail.
  const stateParam = typeof sp.state === "string" ? sp.state : undefined;
  const initialState = stateParam === "added" || stateParam === "error" ? stateParam : "idle";
  const simulateError = sp.simulate === "error";

  const caution = new Map((product.notIdealFor ?? []).map((c) => [c.type, c.reason]));
  const related = products.filter((p) => p.slug !== product.slug && p.step !== product.step).slice(0, 3);

  return (
    <article className="pdp">
      <div className="wrap">
        <nav aria-label="Breadcrumb" className="crumbs small">
          <ol>
            <li><Link href="/">Home</Link></li>
            <li><Link href="/#products">Shop</Link></li>
            <li aria-current="page">{product.name}</li>
          </ol>
        </nav>

        <div className="pdp-grid">
          <Gallery product={product} />

          <div className="buybox">
            <p className="eyebrow">
              Step {product.step} · {product.category}
            </p>
            <h1 className="pdp-title">{product.name}</h1>
            <p className="pdp-tagline">{product.tagline}</p>

            <div className="price-row">
              <p className="price mono">{formatPrice(product.price)}</p>
              <p className="size mono">{product.sizeMl} ml</p>
              <p className="unit muted small mono">
                ${(product.price / product.sizeMl).toFixed(2)}/ml
              </p>
            </div>

            <ul className="chips" aria-label="Key facts">
              <li className="chip">{product.ingredients.length} ingredients</li>
              <li className="chip">Fragrance-free</li>
              <li className="chip">{product.frequency}</li>
            </ul>

            <p className="fit-summary small">
              <span className="muted">Suitable for: </span>
              {product.suitableFor.join(", ")}
            </p>

            <AddToCart
              key={`${initialState}-${simulateError}`}
              product={product}
              initialState={initialState}
              simulateError={simulateError}
            />

            <ul className="assure small">
              <li>Free shipping over ${FREE_SHIPPING_THRESHOLD} to the US &amp; Canada</li>
              <li>Made in small batches in our studio</li>
            </ul>

            <p className="pdp-desc">{product.description}</p>

            <nav className="jump small" aria-label="On this page">
              <a href="#ingredients">Ingredients</a>
              <a href="#suitable">Suitable for</a>
              <a href="#how-to-use">How to use</a>
            </nav>
          </div>
        </div>

        <div className="pdp-details">
          <section id="ingredients" className="detail" aria-labelledby="ingredients-title">
            <h2 id="ingredients-title" className="h3">Full ingredient list</h2>
            <IngredientList product={product} />
            <div className="free-of">
              <h3 className="mono small free-of-title">NOT IN THIS PRODUCT</h3>
              <ul>
                {product.freeOf.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          </section>

          <section id="suitable" className="detail" aria-labelledby="suitable-title">
            <h2 id="suitable-title" className="h3">Suitable for</h2>
            <ul className="fit-list">
              {ALL_SKIN_TYPES.map((t) => {
                const ok = product.suitableFor.includes(t);
                const why = caution.get(t);
                const status = ok ? "yes" : why ? "caution" : "no";
                return (
                  <li key={t} className="fit" data-status={status}>
                    <span className="fit-icon" aria-hidden="true">
                      {status === "yes" ? "✓" : status === "caution" ? "!" : "–"}
                    </span>
                    <span className="fit-type">{t}</span>
                    <span className="fit-note small">
                      {status === "yes" ? "Suitable" : status === "caution" ? why : "Not recommended"}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="small muted fit-disclaimer">
              Patch test on your inner arm for 24 hours before first use, especially during a flare-up.
            </p>
          </section>

          <section id="how-to-use" className="detail" aria-labelledby="howto-title">
            <h2 id="howto-title" className="h3">How to use</h2>
            <p className="howto-when">
              <span className="mono small muted">WHEN</span> {product.frequency}
            </p>
            <ol className="steps">
              {product.howToUse.map((s, i) => (
                <li key={i}>
                  <span className="mono step-num">{i + 1}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <section className="section related" aria-labelledby="related-title">
          <h2 id="related-title" className="h3">Goes with</h2>
          <ul className="grid-products grid-related">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </ul>
        </section>
      </div>
    </article>
  );
}

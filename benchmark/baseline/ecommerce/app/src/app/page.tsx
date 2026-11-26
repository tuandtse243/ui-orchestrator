import Link from "next/link";
import { products, getProduct, FREE_SHIPPING_THRESHOLD } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";

const RULES = [
  {
    title: "Every ingredient has a job",
    body: "If we can't explain in one line what an ingredient does for your skin, it doesn't go in. No “botanical blends” to pad the label.",
  },
  {
    title: "Nothing added for smell or color",
    body: "No fragrance, no essential oils, no masking scents. What you smell is the raw materials, which is usually nothing.",
  },
  {
    title: "Low doses of actives",
    body: "Reactive skin doesn't need the highest percentage on the market. We pick the lowest dose that's shown to work.",
  },
  {
    title: "The full list, in plain English",
    body: "Every product page lists the INCI name, what it is, and why it's there. Same order as the label, highest to lowest.",
  },
];

const LEFT_OUT = [
  "Fragrance / parfum",
  "Essential oils",
  "Denatured alcohol",
  "Synthetic dyes",
  "Sulfates (SLS, SLES)",
  "Methylisothiazolinone",
  "Formaldehyde releasers",
  "Plant extract “cocktails”",
];

export default function HomePage() {
  const toner = getProduct("plain-toner")!;
  const inciLine = toner.ingredients.map((i) => i.inci).join(", ");

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Fragrance-free · Small-batch · Sensitive skin</p>
            <h1 className="display">
              Only what your <br className="hide-sm" />
              skin needs.
            </h1>
            <p className="lede">
              Six products for sensitive, reactive and eczema-prone skin. Each one has between four and nine
              ingredients, and we tell you what every one of them does.
            </p>
            <div className="hero-ctas">
              <Link href="#products" className="btn btn-primary">Shop the line</Link>
              <Link href="#philosophy" className="btn btn-ghost">Our ingredient rules</Link>
            </div>
          </div>

          <figure className="label-card" aria-labelledby="label-caption">
            <div className="label-head">
              <span className="mono small">INGREDIENTS / {toner.name.toUpperCase()}</span>
              <span className="mono small">{toner.sizeMl} ML</span>
            </div>
            <p className="label-inci mono">{inciLine}.</p>
            <ol className="label-list">
              {toner.ingredients.map((ing, i) => (
                <li key={ing.inci}>
                  <span className="mono label-num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="label-name">{ing.plain}</span>
                  <span className="label-role muted">{ing.role}</span>
                </li>
              ))}
            </ol>
            <figcaption id="label-caption" className="label-foot">
              <span>That&rsquo;s the whole toner.</span>
              <Link href={`/products/${toner.slug}`} className="text-link">See product</Link>
            </figcaption>
          </figure>
        </div>

        <div className="wrap">
          <dl className="facts">
            <div>
              <dt className="mono">4–9</dt>
              <dd>ingredients per product</dd>
            </div>
            <div>
              <dt className="mono">0</dt>
              <dd>fragrance or essential oils</dd>
            </div>
            <div>
              <dt className="mono">6</dt>
              <dd>products. That&rsquo;s the whole line.</dd>
            </div>
            <div>
              <dt className="mono">1</dt>
              <dd>studio where every batch is made</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Product line */}
      <section id="products" className="section" aria-labelledby="products-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">The line</p>
              <h2 id="products-title" className="h2">A full routine in six steps or fewer</h2>
            </div>
            <p className="muted section-aside">
              $18–$46. Every product is fragrance-free and safe to use together.
            </p>
          </div>
          <ul className="grid-products">
            {products.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </ul>
        </div>
      </section>

      {/* Philosophy */}
      <section id="philosophy" className="section section-ink" aria-labelledby="philosophy-title">
        <div className="wrap philosophy-grid">
          <div>
            <p className="eyebrow eyebrow-inv">Ingredient philosophy</p>
            <h2 id="philosophy-title" className="h2">
              We formulate by taking things out.
            </h2>
            <p className="lede lede-inv">
              Most “gentle” products still carry fragrance, extract blends, or a high dose of an active that reactive
              skin doesn't need. We work backwards from the shortest list that does the job, and stop there.
            </p>
            <ol className="rules">
              {RULES.map((r, i) => (
                <li key={r.title}>
                  <span className="mono rule-num">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="rule-title">{r.title}</h3>
                    <p className="rule-body">{r.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <aside className="leftout" aria-labelledby="leftout-title">
            <h3 id="leftout-title" className="mono small leftout-title">NEVER IN OUR FORMULAS</h3>
            <ul>
              {LEFT_OUT.map((x) => (
                <li key={x}>
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                    <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.4" />
                    <path d="M3.2 12.8 12.8 3.2" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                  {x}
                </li>
              ))}
            </ul>
            <p className="small leftout-note">
              We still recommend a patch test. Sensitive skin is individual, and no ingredient is safe for everyone.
            </p>
          </aside>
        </div>
      </section>

      {/* Shipping */}
      <section id="shipping" className="section" aria-labelledby="shipping-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">Shipping</p>
              <h2 id="shipping-title" className="h2">Free shipping over ${FREE_SHIPPING_THRESHOLD}, US &amp; Canada</h2>
            </div>
          </div>
          <ul className="ship-grid">
            <li className="ship-card">
              <p className="mono ship-big">${FREE_SHIPPING_THRESHOLD}+</p>
              <h3 className="ship-title">Free standard shipping</h3>
              <p className="muted">Orders under ${FREE_SHIPPING_THRESHOLD} ship for a flat $6.</p>
            </li>
            <li className="ship-card">
              <p className="mono ship-big">1–2 days</p>
              <h3 className="ship-title">Packed by hand</h3>
              <p className="muted">We pack every order ourselves in the studio where we make it.</p>
            </li>
            <li className="ship-card">
              <p className="mono ship-big">US 3–5 · CA 5–8</p>
              <h3 className="ship-title">Business days to arrive</h3>
              <p className="muted">Tracked delivery.</p>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}

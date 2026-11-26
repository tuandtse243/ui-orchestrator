import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="wrap">
        <p className="eyebrow">404</p>
        <h1 className="h2">We couldn&rsquo;t find that page.</h1>
        <p><Link className="text-link" href="/#products">See all six products</Link></p>
      </div>
    </section>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page">
      <div className="state-panel">
        <h1 className="state-title">Page not found</h1>
        <p className="state-text">That page doesn&rsquo;t exist.</p>
        <Link href="/orders" className="btn btn-primary">Back to orders</Link>
      </div>
    </div>
  );
}

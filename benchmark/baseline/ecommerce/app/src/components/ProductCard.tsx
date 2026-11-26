import Link from "next/link";
import { formatPrice, type Product } from "@/lib/products";
import { ProductVisual } from "./ProductVisual";

export function ProductCard({ product }: { product: Product }) {
  return (
    <li className="card">
      <Link href={`/products/${product.slug}`} className="card-link">
        <div className="card-media">
          <ProductVisual product={product} className="card-img" />
          <span className="card-count mono">{product.ingredients.length} ingredients</span>
          {!product.inStock && <span className="tag tag-oos">Sold out</span>}
        </div>
        <div className="card-body">
          <p className="eyebrow">{product.category}</p>
          <h3 className="card-title">{product.name}</h3>
          <p className="card-tagline muted">{product.tagline}</p>
          <p className="card-meta mono">
            <span>{formatPrice(product.price)}</span>
            <span aria-hidden="true">·</span>
            <span>{product.sizeMl} ml</span>
          </p>
        </div>
      </Link>
    </li>
  );
}

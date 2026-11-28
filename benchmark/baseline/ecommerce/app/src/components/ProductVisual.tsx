import type { Product } from "@/lib/products";

export type VisualVariant = "front" | "back" | "texture" | "lifestyle";

type Box = { x: number; y: number; w: number; h: number };

/**
 * Placeholder product imagery drawn in SVG until real photography is supplied.
 * Each product form gets its own silhouette so the grid is still scannable.
 */
function Container({ product, back }: { product: Product; back?: boolean }) {
  const stroke = "#1b2a33";
  const fill = product.tint;
  let label: Box;
  let parts: React.ReactNode;

  switch (product.form) {
    case "pump":
      label = { x: 92, y: 150, w: 56, h: 90 };
      parts = (
        <>
          <rect x="108" y="58" width="44" height="10" rx="3" fill="#fff" stroke={stroke} strokeWidth="2" />
          <rect x="114" y="68" width="12" height="26" fill="#fff" stroke={stroke} strokeWidth="2" />
          <rect x="100" y="94" width="40" height="22" rx="4" fill="#fff" stroke={stroke} strokeWidth="2" />
          <rect x="78" y="114" width="84" height="150" rx="16" fill={fill} stroke={stroke} strokeWidth="2" />
        </>
      );
      break;
    case "dropper":
      label = { x: 96, y: 178, w: 48, h: 64 };
      parts = (
        <>
          <ellipse cx="120" cy="86" rx="13" ry="22" fill="#fff" stroke={stroke} strokeWidth="2" />
          <rect x="104" y="104" width="32" height="34" rx="4" fill="#fff" stroke={stroke} strokeWidth="2" />
          <rect x="86" y="136" width="68" height="128" rx="12" fill={fill} stroke={stroke} strokeWidth="2" />
        </>
      );
      break;
    case "tube":
      label = { x: 98, y: 120, w: 44, h: 80 };
      parts = (
        <>
          <path d="M84 72 H156 L146 226 H94 Z" fill={fill} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <rect x="80" y="64" width="80" height="12" rx="2" fill={fill} stroke={stroke} strokeWidth="2" />
          <rect x="96" y="226" width="48" height="38" rx="6" fill="#fff" stroke={stroke} strokeWidth="2" />
        </>
      );
      break;
    case "jar":
      label = { x: 82, y: 196, w: 76, h: 46 };
      parts = (
        <>
          <rect x="58" y="176" width="124" height="88" rx="14" fill={fill} stroke={stroke} strokeWidth="2" />
          <rect x="54" y="150" width="132" height="30" rx="6" fill="#fff" stroke={stroke} strokeWidth="2" />
        </>
      );
      break;
    default:
      label = { x: 92, y: 140, w: 56, h: 96 };
      parts = (
        <>
          <rect x="102" y="62" width="36" height="34" rx="5" fill="#fff" stroke={stroke} strokeWidth="2" />
          <rect x="82" y="94" width="76" height="170" rx="20" fill={fill} stroke={stroke} strokeWidth="2" />
        </>
      );
  }

  const lines = back ? 6 : 2;
  return (
    <g>
      <ellipse cx="120" cy="268" rx="70" ry="6" fill="#1b2a33" opacity="0.08" />
      {parts}
      <rect x={label.x} y={label.y} width={label.w} height={label.h} rx="3" fill="#fff" stroke={stroke} strokeWidth="1.5" />
      {!back && (
        <text
          x={label.x + label.w / 2}
          y={label.y + 16}
          textAnchor="middle"
          fontSize="9"
          fontFamily="ui-monospace, Menlo, monospace"
          fontWeight="700"
          fill={stroke}
          letterSpacing="1.5"
        >
          SPARE
        </text>
      )}
      {Array.from({ length: lines }).map((_, i) => (
        <rect
          key={i}
          x={label.x + 7}
          y={label.y + (back ? 10 : 26) + i * 8}
          width={(label.w - 14) * (i % 3 === 2 ? 0.6 : 1)}
          height="3"
          rx="1.5"
          fill={stroke}
          opacity={back ? 0.35 : 0.25}
        />
      ))}
    </g>
  );
}

export function ProductVisual({
  product,
  variant = "front",
  className,
}: {
  product: Product;
  variant?: VisualVariant;
  className?: string;
}) {
  const labels: Record<VisualVariant, string> = {
    front: `${product.name}, ${product.sizeMl} ml, front of pack`,
    back: `${product.name}, back label with full ingredient list`,
    texture: `${product.name} texture swatch`,
    lifestyle: `${product.name} on a bathroom shelf`,
  };

  return (
    <svg
      viewBox="0 0 240 300"
      role="img"
      aria-label={`Placeholder image: ${labels[variant]}`}
      className={className}
      preserveAspectRatio="xMidYMid meet"
    >
      {variant === "front" && <Container product={product} />}
      {variant === "back" && <Container product={product} back />}
      {variant === "texture" && (
        <g>
          <path
            d="M60 170 C 50 120, 110 96, 140 118 C 176 92, 206 150, 180 182 C 196 222, 120 238, 100 214 C 64 228, 40 200, 60 170 Z"
            fill={product.tint}
            stroke="#1b2a33"
            strokeWidth="2"
          />
          <path d="M92 150 C 110 136, 140 140, 156 160" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.9" />
        </g>
      )}
      {variant === "lifestyle" && (
        <g>
          <rect x="0" y="0" width="240" height="300" fill={product.tint} opacity="0.55" />
          <rect x="0" y="232" width="240" height="68" fill="#1b2a33" opacity="0.08" />
          <rect x="160" y="40" width="56" height="120" rx="4" fill="#fff" opacity="0.6" />
          <g transform="translate(-22 -10) scale(0.82)">
            <Container product={product} />
          </g>
        </g>
      )}
    </svg>
  );
}

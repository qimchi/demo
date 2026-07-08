// PopX brand assets — used across the storefront, checkout, and POS demos.
// Logomark mimics the bold "POPX" wordmark from the real PopX site
// (the X is rendered as four pixel-stacked squares).

import { D, POPX } from "@/lib/tokens";
import type { Product } from "./products";

export function PopXLogo({
  size = 26,
  inverted = false,
}: {
  size?: number;
  inverted?: boolean;
}) {
  const fg = inverted ? "#fff" : POPX.black;
  const w = size * 3.4;
  return (
    <span
      aria-label="PopX"
      className="inline-flex items-center"
      style={{ height: size }}
    >
      <svg width={w} height={size} viewBox="0 0 170 50" fill="none">
        {/* P */}
        <path
          d="M6 4h22a14 14 0 1 1 0 28H18v14H6V4zm12 11v8h10a4 4 0 0 0 0-8H18z"
          fill={fg}
        />
        {/* O */}
        <path
          d="M62 4a22 22 0 1 0 0 44 22 22 0 0 0 0-44zm0 12a10 10 0 1 1 0 20 10 10 0 0 1 0-20z"
          fill={fg}
        />
        {/* P */}
        <path
          d="M92 4h22a14 14 0 1 1 0 28h-10v14H92V4zm12 11v8h10a4 4 0 0 0 0-8h-10z"
          fill={fg}
        />
        {/* X — four square pixels arranged in an X pattern */}
        <rect x="138" y="4" width="9" height="9" fill={fg} />
        <rect x="158" y="4" width="9" height="9" fill={fg} />
        <rect x="148" y="20" width="9" height="9" fill={fg} />
        <rect x="138" y="36" width="9" height="9" fill={fg} />
        <rect x="158" y="36" width="9" height="9" fill={fg} />
      </svg>
    </span>
  );
}

// Product image tile. We don't have real product photos, so each variant
// gets a flat, confident PopX brand block — no gradients or mascots, so it
// never reads as an AI-generated placeholder on a sales call. All tiles are
// 1:1 with a single thin inner border, radius 16.
export function ProductImage({
  product,
  size = 96,
  className = "",
}: {
  product: Product;
  size?: number;
  className?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden flex-shrink-0 rounded-2xl ${className}`}
      style={{ width: size, height: size, border: `1px solid ${D.line}`, background: D.surface2 }}
    >
      {product.variant === "movement" && (
        <BrandTile bg={POPX.black} fg={POPX.yellow} />
      )}
      {product.variant === "stickers" && (
        <BrandTile bg={POPX.yellow} fg={POPX.black} />
      )}
      {product.variant === "hoodie" && (
        <BrandTile bg={D.raised} fg={POPX.black} />
      )}
    </div>
  );
}

// Flat branded tile: a centered PopX wordmark on a solid brand field.
function BrandTile({ bg, fg }: { bg: string; fg: string }) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{ background: bg }}
    >
      <div className="w-[54%] max-w-[180px]">
        <PopXWordmark fill={fg} />
      </div>
    </div>
  );
}

// Scalable PopX wordmark — fills its container width, mirrors PopXLogo's
// glyphs (the X is four pixel-stacked squares).
function PopXWordmark({ fill }: { fill: string }) {
  return (
    <svg
      viewBox="0 0 170 50"
      fill="none"
      style={{ width: "100%", height: "auto", display: "block" }}
    >
      <path d="M6 4h22a14 14 0 1 1 0 28H18v14H6V4zm12 11v8h10a4 4 0 0 0 0-8H18z" fill={fill} />
      <path d="M62 4a22 22 0 1 0 0 44 22 22 0 0 0 0-44zm0 12a10 10 0 1 1 0 20 10 10 0 0 1 0-20z" fill={fill} />
      <path d="M92 4h22a14 14 0 1 1 0 28h-10v14H92V4zm12 11v8h10a4 4 0 0 0 0-8h-10z" fill={fill} />
      <rect x="138" y="4" width="9" height="9" fill={fill} />
      <rect x="158" y="4" width="9" height="9" fill={fill} />
      <rect x="148" y="20" width="9" height="9" fill={fill} />
      <rect x="138" y="36" width="9" height="9" fill={fill} />
      <rect x="158" y="36" width="9" height="9" fill={fill} />
    </svg>
  );
}

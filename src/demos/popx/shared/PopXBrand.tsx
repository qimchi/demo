// PopX brand assets — used across the storefront, checkout, and POS demos.
// Logomark mimics the bold "POPX" wordmark from the real PopX site
// (the X is rendered as four pixel-stacked squares).

import { POPX } from "@/lib/tokens";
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

// Stylized product image. We don't have real product photos, so the
// "Movement" hero gets a green/yellow graffiti card, and the other
// variants get distinctive treatments. All tiles are 1:1 aspect-ratio
// with object-fit-style framing so they never crop weirdly.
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
      className={`relative overflow-hidden flex-shrink-0 rounded-lg border border-gray-200 bg-gray-100 ${className}`}
      style={{ width: size, height: size }}
    >
      {product.variant === "movement" && <MovementArt size={size} />}
      {product.variant === "stickers" && <StickersArt />}
      {product.variant === "hoodie" && <HoodieArt />}
    </div>
  );
}

function MovementArt({ size }: { size: number }) {
  // Scale the wordmark to the tile so it always fits. Capped at 26px so the
  // grid-card variant (which passes a fluid size of 9999) doesn't blow up.
  const wordmarkSize = Math.min(26, Math.round(size * 0.13));
  const showWordmark = size >= 64;
  return (
    <div
      className="absolute inset-0"
      style={{
        background:
          "radial-gradient(circle at 30% 30%, #4ED36C 0%, #1E7A3A 70%, #103E22 100%)",
      }}
    >
      {showWordmark && (
        <span
          className="absolute top-1.5 left-1.5 text-white font-extrabold leading-none"
          style={{
            fontSize: wordmarkSize,
            letterSpacing: "0.02em",
            textShadow: "0 1px 0 rgba(0,0,0,0.25)",
            fontStyle: "italic",
          }}
        >
          MOVEMENT
        </span>
      )}
      {/* Pixel mascot — chunky character body */}
      <div className="absolute inset-0 flex items-end justify-center pb-2">
        <PixelMascot />
      </div>
      {/* Floor of yellow "stars" */}
      <div
        aria-hidden
        className="absolute bottom-0 left-0 right-0 opacity-80"
        style={{
          height: Math.max(4, Math.round(size * 0.06)),
          background:
            "repeating-linear-gradient(45deg, #F4D34A 0 4px, transparent 4px 8px)",
        }}
      />
    </div>
  );
}

function PixelMascot() {
  // Tiny stylized character — pixel-stacked head + body. SVG is crisp at any size.
  return (
    <svg viewBox="0 0 32 28" width="60%" height="60%" shapeRendering="crispEdges">
      {/* head */}
      <rect x="9" y="2" width="14" height="10" fill="#FFD86B" />
      <rect x="11" y="5" width="2" height="2" fill="#0A0A0A" />
      <rect x="19" y="5" width="2" height="2" fill="#0A0A0A" />
      <rect x="13" y="9" width="6" height="1" fill="#0A0A0A" />
      {/* body */}
      <rect x="7" y="12" width="18" height="10" fill="#3B82F6" />
      <rect x="10" y="14" width="3" height="1" fill="#fff" />
      <rect x="19" y="14" width="3" height="1" fill="#fff" />
      {/* legs */}
      <rect x="9" y="22" width="4" height="4" fill="#0A0A0A" />
      <rect x="19" y="22" width="4" height="4" fill="#0A0A0A" />
    </svg>
  );
}

function StickersArt() {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{
        background:
          "linear-gradient(135deg, #FBCFE8 0%, #C4B5FD 60%, #A78BFA 100%)",
      }}
    >
      <div className="relative w-[68%] h-[68%]">
        <span
          className="absolute top-0 left-0 w-12 h-12 rounded-lg bg-white border-2 border-black flex items-center justify-center font-black text-lg rotate-[-8deg]"
          style={{ boxShadow: "2px 2px 0 #0A0A0A" }}
        >
          POP
        </span>
        <span
          className="absolute bottom-0 right-0 w-12 h-12 rounded-full bg-yellow-300 border-2 border-black flex items-center justify-center font-black text-lg rotate-[12deg]"
          style={{ boxShadow: "2px 2px 0 #0A0A0A" }}
        >
          ★
        </span>
        <span
          className="absolute top-2 right-1 w-9 h-9 rounded-md bg-emerald-400 border-2 border-black rotate-[6deg]"
          style={{ boxShadow: "2px 2px 0 #0A0A0A" }}
        />
      </div>
    </div>
  );
}

function HoodieArt() {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{
        background:
          "linear-gradient(135deg, #1F2937 0%, #0A0A0A 100%)",
      }}
    >
      <svg viewBox="0 0 100 100" width="70%" height="70%" fill="none">
        {/* Hood */}
        <path d="M30 28 Q50 10 70 28 L72 36 L66 38 Q50 28 34 38 L28 36 Z" fill="#3B3F47" />
        {/* Body */}
        <path d="M22 38 L40 36 L40 50 L60 50 L60 36 L78 38 L82 80 L18 80 Z" fill="#4A5159" />
        {/* Pocket */}
        <path d="M38 60 L62 60 L60 75 L40 75 Z" fill="#3B3F47" />
        {/* Embroidered POPX — yellow chest mark */}
        <text x="50" y="55" textAnchor="middle" fontSize="9" fontWeight="900" fill="#FAEB36">POPX</text>
      </svg>
    </div>
  );
}

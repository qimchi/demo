/* eslint-disable @next/next/no-img-element */
import { TOKEN_STYLES } from "@/data/tokens";

export function TokenIcon({
  symbol,
  size = 18,
}: {
  symbol: string;
  size?: number;
}) {
  const t = TOKEN_STYLES[symbol] ?? { bg: "#6B7280", letter: symbol[0] ?? "•" };

  // Prefer a real branded logo when we have one — falls back to the styled
  // letter circle so unsupported tokens still render cleanly.
  if (t.logo) {
    return (
      <img
        src={t.logo}
        alt=""
        aria-hidden
        width={size}
        height={size}
        className="rounded-full flex-shrink-0 block"
        style={{
          width: size,
          height: size,
          boxShadow: "inset 0 0 0 1px rgba(16,24,40,0.08)",
        }}
      />
    );
  }

  return (
    <span
      aria-hidden
      className="rounded-full inline-flex items-center justify-center text-white font-bold flex-shrink-0"
      style={{
        width: size,
        height: size,
        background: t.bg,
        fontStyle: t.italic ? "italic" : "normal",
        fontSize: Math.round(size * 0.55),
        lineHeight: 1,
        boxShadow: "inset 0 0 0 1px rgba(16,24,40,0.08)",
      }}
    >
      {t.letter}
    </span>
  );
}

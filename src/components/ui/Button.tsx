import { BRAND, SHADOW } from "@/lib/tokens";

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md";

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  style,
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
}) {
  const base =
    "inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 focus-visible:ring-offset-1 active:translate-y-px";
  const sizeCls =
    size === "sm" ? "text-[11px] px-3 py-1.5" : "text-[13px] px-4 py-2";

  const variantStyle: React.CSSProperties =
    variant === "primary"
      ? {
          backgroundImage: `linear-gradient(180deg, ${BRAND.blueBright}, ${BRAND.blue})`,
          color: "#fff",
          boxShadow: SHADOW.brandGlow,
        }
      : variant === "secondary"
        ? {
            background: "#fff",
            color: "#111827",
            border: "1px solid #E5E7EB",
            boxShadow: SHADOW.subtle,
          }
        : { color: "#374151" };

  const hover =
    variant === "ghost"
      ? "hover:bg-gray-100"
      : variant === "primary"
        ? "hover:brightness-[1.06]"
        : "hover:bg-gray-50";

  return (
    <button
      className={`${base} ${sizeCls} ${hover} ${className}`}
      style={{ ...variantStyle, ...style }}
      {...rest}
    >
      {children}
    </button>
  );
}

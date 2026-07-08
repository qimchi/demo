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
    "inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
  const sizeCls =
    size === "sm" ? "text-[11px] px-3 py-1.5" : "text-[13px] px-4 py-2";

  const variantStyle: React.CSSProperties =
    variant === "primary"
      ? { background: BRAND.blue, color: "#fff", boxShadow: SHADOW.subtle }
      : variant === "secondary"
        ? {
            background: "#fff",
            color: "#111827",
            border: "1px solid #E5E7EB",
            boxShadow: SHADOW.subtle,
          }
        : { color: "#374151" };

  return (
    <button
      className={`${base} ${sizeCls} ${variant === "ghost" ? "hover:bg-gray-100" : "hover:brightness-[0.97]"} ${className}`}
      style={{ ...variantStyle, ...style }}
      {...rest}
    >
      {children}
    </button>
  );
}

import { BRAND } from "@/lib/tokens";

export type PillTone = "green" | "blue" | "amber" | "gray" | "rose";

const TONE: Record<PillTone, { bg: string; fg: string; border: string }> = {
  green: { bg: "#ECFDF5", fg: "#059669", border: "#A7F3D0" },
  blue: { bg: BRAND.blueLight, fg: BRAND.blue, border: "#DBEAFE" },
  amber: { bg: "#FFFBEB", fg: "#B45309", border: "#FDE68A" },
  gray: { bg: "#F3F4F6", fg: "#4B5563", border: "#E5E7EB" },
  rose: { bg: "#FFF1F2", fg: "#BE123C", border: "#FECDD3" },
};

export function Pill({
  tone,
  children,
  className = "",
  dot = false,
}: {
  tone: PillTone;
  children: React.ReactNode;
  className?: string;
  /** Prepend a small status dot in the tone's foreground color. */
  dot?: boolean;
}) {
  const c = TONE[tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-[0.04em] uppercase border ${className}`}
      style={{ background: c.bg, color: c.fg, borderColor: c.border }}
    >
      {dot && (
        <span
          aria-hidden
          className="inline-block w-1 h-1 rounded-full"
          style={{ background: c.fg }}
        />
      )}
      {children}
    </span>
  );
}

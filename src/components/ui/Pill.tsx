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
}: {
  tone: PillTone;
  children: React.ReactNode;
  className?: string;
}) {
  const c = TONE[tone];
  return (
    <span
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase border ${className}`}
      style={{ background: c.bg, color: c.fg, borderColor: c.border }}
    >
      {children}
    </span>
  );
}

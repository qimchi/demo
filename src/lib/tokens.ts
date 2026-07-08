// ─────────────────────────────────────────────────────────────────────────
// DARK DESIGN LANGUAGE — "Lightspark playground × Ramp density × Cash App
// numerals". Dark canvas, hairline bordered grid (no floating cards), one
// signature accent, vibrant app-icon tiles, engineered mono details.
// ─────────────────────────────────────────────────────────────────────────
// LIGHT — Ramp/Mercury crafted light. Warm off-white canvas, near-black ink,
// crisp warm hairlines. Same SEMANTIC roles as the dark set, so every scene
// that reads these tokens flips light for free.
export const D = {
  // Surfaces, canvas → raised
  bg: "#FAFAF7",
  surface: "#FFFFFF",
  surface2: "#F5F5F1",
  raised: "#F0F0EA",
  raisedHi: "#E9E9E1",
  // Hairline borders
  line: "#E7E5DE",
  lineHi: "#DAD8CF",
  lineActive: "#C5C3B8",
  // Text ramp
  text: "#111310",
  dim: "#565851",
  faint: "#8A8B80",
  ghost: "#B3B3A8",
} as const;

// Signature accent — a confident emerald. Money-in, settled, alive. Tuned to
// read on white as both a fill and (at .base) as text.
export const SIGNAL = {
  base: "#12B76A",
  bright: "#0EA968",
  deep: "#047857",
  text: "#FFFFFF",
  glow: "0 0 0 1px rgba(18,183,106,0.28), 0 12px 30px -12px rgba(18,183,106,0.4)",
  soft: "rgba(18,183,106,0.10)",
  ring: "rgba(18,183,106,0.32)",
} as const;

// Vibrant app-icon tile gradients (Lightspark-style), one per module identity.
export const TILE = {
  emerald: "linear-gradient(160deg,#34F5A0,#0EA85E)",
  blue: "linear-gradient(160deg,#5AA9FF,#2563EB)",
  violet: "linear-gradient(160deg,#A78BFA,#6D28D9)",
  amber: "linear-gradient(160deg,#FBBF24,#D97706)",
  rose: "linear-gradient(160deg,#FB7185,#E11D48)",
  cyan: "linear-gradient(160deg,#4FD8EB,#0891B2)",
  slate: "linear-gradient(160deg,#3A3D45,#17181D)",
  lime: "linear-gradient(160deg,#BEF264,#65A30D)",
} as const;

// Centralized visual tokens shared across scenes. Mirrors what the dashboard
// inlined originally — refactored out so every scene reads from one source.

export const BRAND = {
  blue: "#2563EB",
  blueLight: "#EFF6FF",
  blueDeep: "#1E40AF",
  blueBright: "#3B82F6",
} as const;

// Higher-contrast text ramp — used to lift titles/body off pure white so the
// UI reads crisp on a projector during a live sales call.
export const INK = {
  900: "#0B0F19",
  800: "#111827",
  700: "#1F2937",
  600: "#4B5563",
  500: "#64748B",
  400: "#94A3B8",
  300: "#CBD5E1",
  line: "#E7E9EF",
  lineSoft: "#EDEFF3",
} as const;

// Semantic status colors (dot / pill / accent line) for flows and timelines.
export const STATUS = {
  blue: { fg: "#2563EB", bg: "#EFF6FF", line: "#2563EB" },
  green: { fg: "#059669", bg: "#ECFDF5", line: "#10B981" },
  amber: { fg: "#B45309", bg: "#FFFBEB", line: "#F59E0B" },
  gray: { fg: "#64748B", bg: "#F3F4F6", line: "#CBD5E1" },
} as const;

export const SHADOW = {
  // Bumped off the old ~0.02 alpha so elevation is actually visible.
  subtle: "0 1px 2px rgba(16,24,40,0.06)",
  card: "0 1px 3px rgba(16,24,40,0.06), 0 1px 2px rgba(16,24,40,0.04)",
  cardHover:
    "0 1px 2px rgba(16,24,40,0.04), 0 18px 40px -16px rgba(37,99,235,0.22)",
  lift: "0 1px 2px rgba(16,24,40,0.05), 0 12px 28px -12px rgba(16,24,40,0.18)",
  // Blue glow for the primary button so the main CTA carries brand weight.
  brandGlow:
    "0 1px 2px rgba(37,99,235,0.35), 0 6px 16px -6px rgba(37,99,235,0.45)",
  popover:
    "0 12px 32px -12px rgba(0,0,0,0.18), 0 4px 12px -4px rgba(0,0,0,0.06)",
  drawer: "-12px 0 28px -12px rgba(0,0,0,0.12)",
} as const;

export const RADIUS = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
} as const;

// Standard easing for tasteful UI motion.
export const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
// Springier easing for pops/entrances.
export const EASE_SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";

// PopX site palette — used by the /popx + /popx-pos demos so they read as
// the real PopX checkout, then Stableyard's widget visibly takes over.
export const POPX = {
  yellow: "#FAEB36",
  yellowSoft: "#FFF6A8",
  black: "#0A0A0A",
  ink: "#111111",
  pillDark: "#1A1A1A",
  red: "#E53935",
  olive: "#6B6F4E",
  bg: "#F7F7F8",
  border: "#E5E5E5",
} as const;

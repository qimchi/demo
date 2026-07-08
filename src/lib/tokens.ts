// Centralized visual tokens shared across scenes. Mirrors what the dashboard
// inlined originally — refactored out so every scene reads from one source.

export const BRAND = {
  blue: "#2563EB",
  blueLight: "#EFF6FF",
  blueDeep: "#1E40AF",
} as const;

export const SHADOW = {
  subtle: "0 1px 2px 0 rgba(0,0,0,0.02), 0 1px 3px 0 rgba(0,0,0,0.02)",
  card: "0 1px 4px -1px rgba(0,0,0,0.04)",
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

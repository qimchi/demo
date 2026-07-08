// Decorative vertical-stripe pattern lifted from the "agentic commerce" Figma.
// Pure presentation — fixed color sequence, repeated. Hidden on small screens
// (the panel is hidden anyway under the lg breakpoint).

const STRIPES: { color: string; w: number }[] = [
  { color: "#637835", w: 3 },
  { color: "#637835", w: 3 },
  { color: "#637835", w: 3 },
  { color: "#637835", w: 3 },
  { color: "#637835", w: 3 },
  { color: "#ec75af", w: 49 },
  { color: "#637835", w: 9 },
  { color: "#ffc327", w: 21 },
  { color: "#8fa4cf", w: 4 },
  { color: "#ff820a", w: 22 },
  { color: "#feadd6", w: 6 },
  { color: "#637835", w: 11 },
  { color: "#8fa4cf", w: 8 },
];

// Total width of one stripe block. Used to repeat horizontally just enough.
const BLOCK_W = STRIPES.reduce((acc, s) => acc + s.w, 0) + STRIPES.length * 4;

export function StripeBackdrop() {
  // 8 horizontal repeats keeps it readable on ultra-wide.
  const blocks = Array.from({ length: 8 });
  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{ background: "#82a4ec" }}
      aria-hidden
    >
      <div className="absolute inset-y-0 left-0 flex">
        {blocks.map((_, i) => (
          <div
            key={i}
            className="flex items-stretch"
            style={{ width: BLOCK_W, gap: 4 }}
          >
            {STRIPES.map((s, j) => (
              <div
                key={j}
                style={{
                  background: s.color,
                  width: s.w,
                  flexShrink: 0,
                }}
              />
            ))}
          </div>
        ))}
      </div>
      {/* Soft vignette so the white widget pops without a hard edge. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 50% 50%, rgba(130,164,236,0) 30%, rgba(130,164,236,0.55) 75%, rgba(130,164,236,0.85) 100%)",
        }}
      />
    </div>
  );
}

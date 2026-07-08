import { D, POPX } from "@/lib/tokens";

// Two-step "01. Payment ─ 02. Shipment" indicator from the PopX checkout.
// Yellow dot = active, hairline circle = upcoming. Mono keys on the dark suite.
export function StepIndicator({
  active,
}: {
  active: 1 | 2;
}) {
  return (
    <div className="flex flex-col items-center gap-2.5 select-none">
      <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em]">
        <span style={{ color: active === 1 ? D.text : D.ghost }}>
          01 · Payment
        </span>
        <span className="hidden sm:inline" style={{ color: D.line }}>
          —
        </span>
        <span style={{ color: active === 2 ? D.text : D.ghost }}>
          02 · Shipment
        </span>
      </div>
      <div className="flex items-center gap-3">
        <Dot active={active === 1} />
        <span
          aria-hidden
          className="block h-px w-24 sm:w-40"
          style={{
            backgroundImage: `repeating-linear-gradient(90deg, ${D.lineHi} 0 4px, transparent 4px 8px)`,
          }}
        />
        <Dot active={active === 2} />
      </div>
    </div>
  );
}

function Dot({ active }: { active: boolean }) {
  return (
    <span
      className="w-3.5 h-3.5 rounded-full flex items-center justify-center"
      style={{
        background: active ? POPX.yellow : "transparent",
        border: active ? "none" : `1.5px solid ${D.lineActive}`,
      }}
    >
      {active && (
        <span className="w-1.5 h-1.5 rounded-full" style={{ background: POPX.black }} />
      )}
    </span>
  );
}

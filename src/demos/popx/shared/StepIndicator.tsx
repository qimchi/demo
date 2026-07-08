import { POPX } from "@/lib/tokens";

// Two-step "01. Payment ─ 02. Shipment" indicator from the PopX checkout.
// Yellow dot = active, light circle = upcoming.
export function StepIndicator({
  active,
}: {
  active: 1 | 2;
}) {
  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <div className="flex items-center gap-3 text-[13px] font-bold tracking-tight">
        <span className={active === 1 ? "text-gray-900" : "text-gray-400"}>
          01.&nbsp;Payment
        </span>
        <span className="text-gray-300 hidden sm:inline">&nbsp;</span>
        <span className={active === 2 ? "text-gray-900" : "text-gray-400"}>
          02.&nbsp;Shipment
        </span>
      </div>
      <div className="flex items-center gap-3">
        <Dot active={active === 1} />
        <span
          aria-hidden
          className="block h-px w-24 sm:w-40"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, #C9C9C9 0 4px, transparent 4px 8px)",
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
        border: active ? "none" : "1.5px solid #D4D4D4",
      }}
    >
      {active && (
        <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#0A0A0A" }} />
      )}
    </span>
  );
}

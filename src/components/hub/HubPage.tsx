"use client";

import { MODULES } from "@/demos/registry";
import { StableyardMark } from "@/components/icons";
import { D, SIGNAL } from "@/lib/tokens";
import { ModuleCard } from "./ModuleCard";

export default function HubPage() {
  const liveCount = MODULES.filter((m) => m.status === "interactive").length;

  return (
    <div
      className="min-h-dvh w-full overflow-y-auto sy-grid-bg"
      style={{
        background:
          "radial-gradient(80% 50% at 50% -12%, rgba(62,227,139,0.10) 0%, rgba(62,227,139,0) 55%), #FAFAF7",
      }}
    >
      <div className="mx-auto max-w-[1060px] px-6 py-14 md:py-20">
        {/* Brand row */}
        <div className="flex items-center gap-3">
          <span
            className="w-8 h-8 rounded-[9px] flex items-center justify-center"
            style={{ background: "#FFFFFF", border: `1px solid ${D.lineHi}` }}
          >
            <StableyardMark size={18} />
          </span>
          <span
            className="font-mono text-[11px] uppercase tracking-[0.22em]"
            style={{ color: D.dim }}
          >
            stableyard
          </span>
          <span
            className="ml-1 inline-flex items-center gap-1.5 font-mono text-[11px]"
            style={{ color: D.faint }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full sy-breathe"
              style={{ background: SIGNAL.base, boxShadow: SIGNAL.glow }}
            />
            live demo suite
          </span>
        </div>

        {/* Two-tone headline */}
        <h1
          className="mt-8 text-[44px] md:text-[62px] font-semibold leading-[0.98] tracking-[-0.035em]"
          style={{ color: D.text }}
        >
          Stablecoin payments,
          <br />
          <span style={{ color: D.faint }}>settled end to end.</span>
        </h1>
        <p
          className="mt-5 text-[16px] leading-relaxed max-w-[52ch]"
          style={{ color: D.dim }}
        >
          Nine self-contained product demos — tap-to-pay, checkout, deposits and
          the live Stableyard widget — the way stablecoins actually move money.
        </p>

        {/* Section rule */}
        <div className="mt-12 mb-0 flex items-center gap-4">
          <span
            className="font-mono text-[11px] uppercase tracking-[0.18em]"
            style={{ color: D.faint }}
          >
            Choose a demo
          </span>
          <span className="flex-1 sy-rule" />
          <span className="font-mono text-[11px]" style={{ color: D.ghost }}>
            {String(liveCount).padStart(2, "0")} / {String(MODULES.length).padStart(2, "0")} live
          </span>
        </div>

        {/* Bordered grid — hairline cells, no gaps */}
        <div
          className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px overflow-hidden rounded-2xl"
          style={{ background: D.line, border: `1px solid ${D.line}` }}
        >
          {MODULES.map((m, i) => (
            <ModuleCard key={m.id} module={m} index={i} />
          ))}
          {/* filler cell to complete the grid line-work when count isn't a multiple of 3 */}
          {MODULES.length % 3 !== 0 && (
            <div
              className="hidden lg:block"
              style={{ background: D.bg }}
              aria-hidden
            />
          )}
        </div>

        <footer
          className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px]"
          style={{ color: D.ghost }}
        >
          <span>UI only · no backend · no real payments</span>
          <span style={{ color: D.line }}>│</span>
          <span>stableyard/demo · v0.2</span>
        </footer>
      </div>
    </div>
  );
}

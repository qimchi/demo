"use client";

import { useEffect, useRef, useState } from "react";
import { useSpeed } from "@/context/DemoContext";
import { wait } from "@/utils/timing";
import { AgentTranscript } from "./AgentTranscript";
import { SettlementReceipt } from "./SettlementReceipt";
import { WidgetsIcon } from "@/components/icons";
import { D, SIGNAL, TILE } from "@/lib/tokens";

// ─────────────────────────────────────────────────────────────────────────
// AGENTIC COMMERCE — an autonomous procurement agent ("Atlas") gets a task,
// reasons about it, and calls the Stableyard stack to settle the purchase in
// USDT, end to end, with no human in the loop. Auto-plays once on mount.
//
//   LEFT  — the agent's live work log (task → reasoning → SDK tool calls)
//   RIGHT — the Stableyard receipt resolving into a settled USDT payment
//
// A single monotonic phase index drives both panels so they stay in lockstep.
// ─────────────────────────────────────────────────────────────────────────

const STEPS = [
  "idle",
  "task",
  "reason",
  "register",
  "vault",
  "quote",
  "order",
  "settled",
] as const;
type Phase = (typeof STEPS)[number];

const SEQ: { phase: Phase; ms: number }[] = [
  { phase: "task", ms: 1100 },
  { phase: "reason", ms: 2000 },
  { phase: "register", ms: 1150 },
  { phase: "vault", ms: 1150 },
  { phase: "quote", ms: 1350 },
  { phase: "order", ms: 1650 },
  { phase: "settled", ms: 0 },
];

export default function WidgetsScene() {
  const [phase, setPhase] = useState<Phase>("idle");
  const speed = useSpeed();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const ac = new AbortController();
    (async () => {
      try {
        await wait(700, speed, ac.signal);
        for (const s of SEQ) {
          setPhase(s.phase);
          if (s.ms > 0) await wait(s.ms, speed, ac.signal);
        }
      } catch {
        /* aborted on unmount */
      }
    })();
    return () => ac.abort();
  }, [speed]);

  const p = STEPS.indexOf(phase);

  return (
    <div
      className="absolute inset-0 flex flex-col overflow-hidden sy-grid-bg"
      style={{ background: D.bg }}
    >
      {/* Subtle top-right signature glow on the canvas. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(72% 46% at 84% -6%, rgba(18,183,106,0.08) 0%, rgba(18,183,106,0) 55%)",
        }}
      />

      <SceneHeader p={p} />

      <div className="relative flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        {/* LEFT — agent work log */}
        <div className="min-h-0" style={{ borderRight: `1px solid ${D.line}` }}>
          <AgentTranscript p={p} />
        </div>

        {/* RIGHT — settlement receipt on the canvas */}
        <div className="relative min-h-0 flex items-center justify-center p-6 lg:p-8 overflow-y-auto">
          <SettlementReceipt p={p} />
        </div>
      </div>
    </div>
  );
}

function SceneHeader({ p }: { p: number }) {
  const active = p >= 1;
  const label =
    p >= 7
      ? "Task complete"
      : p === 6
        ? "Settling in USDT"
        : p >= 3
          ? "Calling Stableyard"
          : p === 2
            ? "Reasoning"
            : "Standing by";

  return (
    <header
      className="relative flex-shrink-0 px-6 md:px-8 py-5 flex items-start justify-between gap-6"
      style={{ borderBottom: `1px solid ${D.line}`, background: D.bg }}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2.5">
          <span
            className="w-6 h-6 rounded-[7px] flex items-center justify-center text-white flex-shrink-0"
            style={{ background: TILE.slate, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.16)" }}
          >
            <WidgetsIcon size={13} />
          </span>
          <span
            className="font-mono text-[11px] uppercase tracking-[0.2em]"
            style={{ color: D.faint }}
          >
            Stableyard · Agentic Commerce
          </span>
        </div>

        <h1
          className="mt-3 text-[24px] md:text-[30px] font-semibold leading-[1.02] tracking-[-0.03em]"
          style={{ color: D.text }}
        >
          Agents that pay.{" "}
          <span style={{ color: D.faint }}>Settled in USDT.</span>
        </h1>

        <p
          className="mt-1.5 text-[13px] md:text-[13.5px] leading-snug max-w-[64ch]"
          style={{ color: D.dim }}
        >
          Atlas takes a task, reasons about it, then calls the Stableyard stack
          to settle the purchase in stablecoins — end to end, no human in the loop.
        </p>
      </div>

      <div className="hidden sm:flex items-center gap-2.5 flex-shrink-0 pt-1">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px]"
          style={{ border: `1px solid ${D.line}`, background: D.surface, color: D.dim }}
        >
          <span
            className="inline-flex items-center justify-center rounded-full"
            style={{ width: 14, height: 14, background: SIGNAL.base }}
          >
            <span className="text-white" style={{ fontSize: 9, fontWeight: 700, lineHeight: 1 }}>
              ₮
            </span>
          </span>
          USDT
        </span>

        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em]"
          style={{
            border: `1px solid ${active ? SIGNAL.ring : D.line}`,
            background: active ? SIGNAL.soft : D.surface,
            color: active ? SIGNAL.base : D.faint,
          }}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${active && p < 7 ? "sy-breathe" : ""}`}
            style={{
              background: active ? SIGNAL.base : D.lineActive,
              boxShadow: active ? SIGNAL.glow : "none",
            }}
          />
          {label}
        </span>
      </div>
    </header>
  );
}

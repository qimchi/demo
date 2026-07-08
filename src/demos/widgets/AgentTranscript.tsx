"use client";

import { useEffect, useRef } from "react";
import { CheckIcon } from "@/components/icons";
import { D, SIGNAL, TILE } from "@/lib/tokens";

// ─────────────────────────────────────────────────────────────────────────
// LEFT PANEL — the agent's live work log. An autonomous procurement agent
// ("Atlas") receives a task, reasons about it in the open, then FIRES the
// Stableyard SDK as a sequence of tool calls that each resolve to a mono
// "200 OK". Rendered as an engineered timeline (rail + nodes, à la the
// settlement ledger) so the whole pipeline reads as one deliberate plan
// that lights up as the agent executes it.
//
// Progress is driven by a single monotonic index `p` (0…7) from the scene:
//   0 idle · 1 task · 2 reason · 3 register · 4 vault · 5 quote · 6 order · 7 settled
// ─────────────────────────────────────────────────────────────────────────

const TASK =
  "Reorder 200 units of PLA filament before Friday. Keep it under the $2,400 budget.";

const THOUGHTS: { text: string; tag: string }[] = [
  { text: "Parsed the request", tag: "PLA filament · 200u · due Fri" },
  { text: "Ranked 3 vendors by stock + lead time", tag: "→ FilamentWorks · ships Thu" },
  { text: "Priced the order", tag: "200 × $11.40 = $2,280.00" },
  { text: "Checked the budget ceiling", tag: "$2,280 < $2,400 ✓" },
  { text: "Chose the settlement rail", tag: "USDT · Stableyard" },
];

type Call = {
  method: string;
  path: string;
  title: string;
  result: string;
  latency: string;
};

// The four Stableyard stack calls the agent fires to move the money.
const CALLS: Call[] = [
  {
    method: "POST",
    path: "/sdk/v1/register",
    title: "Register money account",
    result: "acct_9F2A41C7",
    latency: "128ms",
  },
  {
    method: "POST",
    path: "/sdk/v1/create-vault",
    title: "Provision settlement vault",
    result: "vlt_7C41B0D2",
    latency: "164ms",
  },
  {
    method: "POST",
    path: "/sdk/v1/quote",
    title: "Quote $2,280.00 → USDT",
    result: "2,280.00 USDT · lock 30s",
    latency: "203ms",
  },
  {
    method: "POST",
    path: "/sdk/v1/order",
    title: "Settle payment to vendor",
    result: "tx 0x8f2a…41d7",
    latency: "512ms",
  },
];

// Phase index of the first tool call. CALLS[i] lives at index CALL_BASE + i.
const CALL_BASE = 3;

export function AgentTranscript({ p }: { p: number }) {
  const bodyRef = useRef<HTMLDivElement>(null);

  // Keep the newest work in view as the agent progresses.
  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [p]);

  const active = p >= 1;
  const statusText =
    p >= 7
      ? "Task complete"
      : p === 6
        ? "Settling"
        : p >= CALL_BASE
          ? "Calling tools"
          : p === 2
            ? "Reasoning"
            : "Booting";

  const callState = (i: number): NodeState => {
    const at = CALL_BASE + i;
    if (p < at) return "idle";
    if (p === at) return "active";
    return "done";
  };

  return (
    <div className="h-full flex flex-col" style={{ background: D.surface }}>
      {/* Console header — agent identity + live status */}
      <div
        className="flex-shrink-0 flex items-center justify-between px-5 py-4"
        style={{ borderBottom: `1px solid ${D.line}` }}
      >
        <div className="flex items-center gap-3">
          <span className="relative">
            <span
              className="w-9 h-9 rounded-[11px] flex items-center justify-center"
              style={{
                background: TILE.slate,
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.16), 0 6px 16px -10px rgba(0,0,0,0.5)",
              }}
            >
              <AgentGlyph />
            </span>
            {active && (
              <span
                className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full"
                style={{ background: SIGNAL.base, border: `2px solid ${D.surface}` }}
              />
            )}
          </span>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-semibold" style={{ color: D.text }}>
                Atlas
              </span>
              <span
                className="font-mono text-[10px] uppercase tracking-[0.12em]"
                style={{ color: D.faint }}
              >
                procurement agent
              </span>
            </div>
            <span className="font-mono text-[10px]" style={{ color: D.ghost }}>
              sy-agent · reasoning-v4
            </span>
          </div>
        </div>

        <div
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em]"
          style={{
            border: `1px solid ${active ? SIGNAL.ring : D.line}`,
            background: active ? SIGNAL.soft : D.bg,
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
          {statusText}
        </div>
      </div>

      {/* Scrollable timeline */}
      <div ref={bodyRef} className="flex-1 min-h-0 overflow-y-auto px-5 pt-5 pb-10">
        {/* 1 · Inbound task */}
        <TimelineRow
          node={<Dot state={p >= 1 ? "task" : "idle"} />}
          fill={p >= 2}
        >
          <div style={{ opacity: p >= 1 ? 1 : 0.4 }}>
            <Eyebrow>Inbound task · #PO-4821</Eyebrow>
            <div
              className="mt-2 rounded-xl px-3.5 py-3"
              style={{ background: D.bg, border: `1px solid ${D.line}` }}
            >
              <p className="text-[13.5px] leading-snug" style={{ color: D.text }}>
                {TASK}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <MetaChip>priority · high</MetaChip>
                <MetaChip>due · Fri</MetaChip>
                <MetaChip>budget · $2,400</MetaChip>
              </div>
            </div>
          </div>
        </TimelineRow>

        {/* 2 · Reasoning */}
        <TimelineRow
          node={<Dot state={p === 2 ? "active" : p > 2 ? "done" : "idle"} />}
          fill={p >= 3}
        >
          <div style={{ opacity: p >= 2 ? 1 : 0.4 }}>
            <Eyebrow>Reasoning</Eyebrow>
            <div className="mt-2 flex flex-col gap-2">
              {p >= 2 ? (
                THOUGHTS.map((t, i) => (
                  <div
                    key={i}
                    className="sy-rise"
                    style={{ animationDelay: `${i * 220}ms` }}
                  >
                    <div className="flex items-start gap-2">
                      <span className="mt-[3px]" style={{ color: SIGNAL.base }}>
                        ›
                      </span>
                      <span className="text-[12.5px] leading-snug" style={{ color: D.dim }}>
                        {t.text}
                      </span>
                    </div>
                    <div
                      className="mt-0.5 ml-4 font-mono text-[11px]"
                      style={{ color: D.faint }}
                    >
                      {t.tag}
                    </div>
                  </div>
                ))
              ) : (
                <span className="font-mono text-[11px]" style={{ color: D.ghost }}>
                  analyzing task…
                </span>
              )}
            </div>
          </div>
        </TimelineRow>

        {/* 3–6 · SDK tool calls */}
        {CALLS.map((call, i) => (
          <TimelineRow
            key={call.path}
            node={<Dot state={callState(i)} />}
            fill={i < CALLS.length - 1 ? p >= CALL_BASE + i + 1 : p >= 7}
          >
            {i === 0 && (
              <div className="mb-2" style={{ opacity: p >= 2 ? 1 : 0.4 }}>
                <Eyebrow>Stableyard stack · tool calls</Eyebrow>
              </div>
            )}
            <ToolCall call={call} state={callState(i)} />
          </TimelineRow>
        ))}

        {/* 7 · Result */}
        <TimelineRow node={<Dot state={p >= 7 ? "check" : "idle"} />} isLast>
          <div style={{ opacity: p >= 7 ? 1 : 0.4 }}>
            <Eyebrow>Result</Eyebrow>
            {p >= 7 ? (
              <div
                className="sy-pop mt-2 rounded-xl px-3.5 py-3"
                style={{ background: SIGNAL.soft, border: `1px solid ${SIGNAL.ring}` }}
              >
                <p className="text-[13.5px] leading-snug" style={{ color: D.text }}>
                  Paid FilamentWorks{" "}
                  <span className="font-mono font-medium" style={{ color: SIGNAL.deep }}>
                    2,280.00 USDT
                  </span>{" "}
                  — order{" "}
                  <span className="font-mono font-medium" style={{ color: D.text }}>
                    #PO-4821
                  </span>{" "}
                  confirmed.
                </p>
                <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.1em]" style={{ color: SIGNAL.base }}>
                  settled autonomously · no human approval
                </p>
              </div>
            ) : (
              <span className="mt-1 block font-mono text-[11px]" style={{ color: D.ghost }}>
                awaiting settlement…
              </span>
            )}
          </div>
        </TimelineRow>
      </div>
    </div>
  );
}

/* ── Timeline scaffold: node column (dot + drawing connector) + content ── */
function TimelineRow({
  node,
  fill,
  isLast,
  children,
}: {
  node: React.ReactNode;
  fill?: boolean;
  isLast?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3.5">
      <div className="flex flex-col items-center flex-shrink-0" style={{ width: 16 }}>
        {node}
        {!isLast && (
          <span
            className="relative w-px flex-1 my-1.5"
            style={{ background: D.lineHi, minHeight: 16 }}
          >
            <span
              className={fill ? "sy-draw-y" : ""}
              style={{
                position: "absolute",
                inset: 0,
                background: fill ? SIGNAL.base : "transparent",
                transformOrigin: "top",
              }}
            />
          </span>
        )}
      </div>
      <div className="flex-1 min-w-0 pb-5">{children}</div>
    </div>
  );
}

type NodeState = "idle" | "active" | "done" | "check" | "task";

function Dot({ state }: { state: NodeState }) {
  if (state === "check") {
    return (
      <span
        className="mt-0.5 sy-pop flex items-center justify-center rounded-full flex-shrink-0"
        style={{ width: 16, height: 16, background: SIGNAL.base, boxShadow: `0 0 0 4px ${SIGNAL.soft}` }}
      >
        <CheckIcon size={10} className="text-white" />
      </span>
    );
  }
  if (state === "active") {
    return (
      <span
        className="mt-1 relative flex items-center justify-center flex-shrink-0"
        style={{ width: 12, height: 12 }}
      >
        <span
          className="absolute inline-flex h-full w-full rounded-full animate-ping"
          style={{ background: SIGNAL.base, opacity: 0.7 }}
        />
        <span
          className="relative inline-flex rounded-full"
          style={{ width: 10, height: 10, background: SIGNAL.base, boxShadow: `0 0 0 3px ${SIGNAL.soft}` }}
        />
      </span>
    );
  }
  if (state === "done") {
    return (
      <span
        className="mt-1 rounded-full flex-shrink-0"
        style={{ width: 10, height: 10, background: SIGNAL.base }}
      />
    );
  }
  if (state === "task") {
    return (
      <span
        className="mt-1 rounded-full flex-shrink-0"
        style={{ width: 10, height: 10, background: D.text }}
      />
    );
  }
  return (
    <span
      className="mt-1 rounded-full flex-shrink-0"
      style={{ width: 10, height: 10, background: "transparent", border: `2px solid ${D.lineActive}` }}
    />
  );
}

/* ── A single Stableyard SDK tool call ── */
function ToolCall({ call, state }: { call: Call; state: NodeState }) {
  const idle = state === "idle";
  return (
    <div
      className="rounded-xl px-3.5 py-2.5 transition-all duration-300"
      style={{
        background: idle ? "transparent" : D.surface,
        border: `1px solid ${state === "active" ? SIGNAL.ring : D.line}`,
        opacity: idle ? 0.5 : 1,
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] truncate">
          <span style={{ color: state === "done" ? SIGNAL.base : D.faint }}>{call.method}</span>{" "}
          <span style={{ color: idle ? D.faint : D.dim }}>{call.path}</span>
        </span>
        {state === "done" ? (
          <span
            className="sy-pop inline-flex items-center gap-1 font-mono text-[10px] flex-shrink-0"
            style={{ color: SIGNAL.base }}
          >
            <CheckIcon size={10} /> 200 OK
          </span>
        ) : state === "active" ? (
          <ThreeDots />
        ) : (
          <span className="font-mono text-[10px] flex-shrink-0" style={{ color: D.ghost }}>
            queued
          </span>
        )}
      </div>
      <div className="mt-1 flex items-center justify-between gap-2">
        <span
          className="text-[13px] font-medium"
          style={{ color: idle ? D.faint : D.text }}
        >
          {call.title}
        </span>
        {state === "done" && (
          <span className="font-mono text-[10px] flex-shrink-0" style={{ color: D.ghost }}>
            {call.latency}
          </span>
        )}
      </div>
      {state === "done" && (
        <div
          className="sy-rise mt-1.5 flex items-center gap-1.5 font-mono text-[11px]"
          style={{ color: D.dim }}
        >
          <span style={{ color: SIGNAL.base }}>→</span>
          <span className="truncate">{call.result}</span>
        </div>
      )}
    </div>
  );
}

function ThreeDots() {
  return (
    <span className="inline-flex items-center gap-0.5 flex-shrink-0" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="rounded-full sy-breathe"
          style={{ width: 4, height: 4, background: SIGNAL.base, animationDelay: `${i * 180}ms` }}
        />
      ))}
    </span>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="font-mono text-[10px] uppercase tracking-[0.16em]"
      style={{ color: D.faint }}
    >
      {children}
    </span>
  );
}

function MetaChip({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="font-mono text-[10px] rounded px-1.5 py-0.5"
      style={{ background: D.surface2, border: `1px solid ${D.line}`, color: D.dim }}
    >
      {children}
    </span>
  );
}

function AgentGlyph() {
  // Minimal node-graph mark — reads as "reasoning agent".
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M7.6 8.4L11.2 14.8M16.4 8.4L12.8 14.8M8 7h8"
        stroke="#fff"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.8"
      />
      <circle cx="6" cy="7" r="2" fill="#fff" />
      <circle cx="18" cy="7" r="2" fill="#fff" />
      <circle cx="12" cy="17" r="2.4" fill="#fff" />
    </svg>
  );
}

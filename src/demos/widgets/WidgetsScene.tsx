"use client";

import { useEffect, useRef, useState } from "react";
import { useSpeed } from "@/context/DemoContext";
import { wait } from "@/utils/timing";
import { CodePanel, type StepName } from "./CodePanel";
import { SpawnedWidget } from "./SpawnedWidget";
import { StripeBackdrop } from "./StripeBackdrop";

// "Agentic commerce" — three SDK calls spin up a customer-facing payment
// widget. Auto-plays once on mount; user can also poke "Pay now" inside the
// spawned widget to drive it through to settled.

const SEQUENCE: { step: StepName; ms: number }[] = [
  { step: "register", ms: 1300 },
  { step: "vault", ms: 1300 },
  { step: "quote", ms: 1300 },
  { step: "ready", ms: 0 },
];

export default function WidgetsScene() {
  const [step, setStep] = useState<StepName>("idle");
  const speed = useSpeed();
  const startedRef = useRef(false);

  // Kick off the SDK sequence on mount. Re-mount (Restart) resets to idle and
  // replays.
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    const ac = new AbortController();
    (async () => {
      try {
        // Brief pause so the user can register the empty state.
        await wait(700, speed, ac.signal);
        for (const { step: s, ms } of SEQUENCE) {
          setStep(s);
          if (ms > 0) await wait(ms, speed, ac.signal);
        }
      } catch {
        // aborted on unmount
      }
    })();
    return () => ac.abort();
  }, [speed]);

  // Pay → confirming → settled state machine.
  useEffect(() => {
    if (step !== "paying") return;
    const ac = new AbortController();
    (async () => {
      try {
        await wait(1800, speed, ac.signal);
        setStep("settled");
      } catch {
        // aborted
      }
    })();
    return () => ac.abort();
  }, [step, speed]);

  return (
    <div className="absolute inset-0 flex flex-col bg-[#0F1117] overflow-hidden">
      <SceneHeader step={step} />

      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Left — animated SDK panel */}
        <div className="relative min-h-0 p-4 lg:p-6">
          <CodePanel step={step} />
        </div>

        {/* Right — striped showcase + spawned widget */}
        <div className="relative min-h-0 overflow-hidden flex items-center justify-center p-6 lg:p-10">
          <StripeBackdrop />
          <div className="relative">
            <SpawnedWidget step={step} onPay={() => setStep("paying")} />
            <StatusOrbits step={step} />
          </div>
        </div>
      </div>
    </div>
  );
}

function SceneHeader({ step }: { step: StepName }) {
  return (
    <header className="flex-shrink-0 border-b border-white/5 bg-[#0F1117] px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span
          className="inline-flex items-center justify-center w-7 h-7 rounded-md text-black"
          style={{ background: "#49DBC8" }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M8 6l-4 6 4 6M16 6l4 6-4 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <div className="leading-tight">
          <h1 className="text-[14px] font-semibold tracking-tight text-white">
            Agentic Commerce
          </h1>
          <p className="text-[11px] text-white/45">
            Spin up a customer-facing payment widget in three API calls.
          </p>
        </div>
      </div>
      <StepIndicator step={step} />
    </header>
  );
}

function StepIndicator({ step }: { step: StepName }) {
  const labels: { id: StepName; label: string }[] = [
    { id: "register", label: "Register" },
    { id: "vault", label: "Create vault" },
    { id: "quote", label: "Quote" },
    { id: "ready", label: "Mount widget" },
  ];
  const order: StepName[] = ["idle", "register", "vault", "quote", "ready", "paying", "settled"];
  const activeIdx = order.indexOf(step);
  return (
    <div className="hidden md:flex items-center gap-1.5">
      {labels.map((l) => {
        const myIdx = order.indexOf(l.id);
        const isDone = activeIdx > myIdx;
        const isActive = activeIdx === myIdx;
        return (
          <span
            key={l.id}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium tracking-wide transition-colors"
            style={{
              background: isActive
                ? "rgba(73,219,200,0.12)"
                : isDone
                  ? "rgba(73,219,200,0.05)"
                  : "rgba(255,255,255,0.04)",
              color: isActive
                ? "#49DBC8"
                : isDone
                  ? "rgba(73,219,200,0.7)"
                  : "rgba(255,255,255,0.4)",
              border: `1px solid ${
                isActive ? "rgba(73,219,200,0.3)" : "rgba(255,255,255,0.06)"
              }`,
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{
                background: isDone
                  ? "#49DBC8"
                  : isActive
                    ? "#49DBC8"
                    : "rgba(255,255,255,0.25)",
              }}
            />
            {l.label}
          </span>
        );
      })}
    </div>
  );
}

// Animated rings around the widget when an SDK call is in flight — visual
// reinforcement that the widget is being assembled by the code panel.
function StatusOrbits({ step }: { step: StepName }) {
  const inFlight = step === "register" || step === "vault" || step === "quote";
  if (!inFlight) return null;
  return (
    <>
      <span
        aria-hidden
        className="absolute inset-0 rounded-[28px] pointer-events-none animate-pulse"
        style={{
          boxShadow: "0 0 0 6px rgba(73,219,200,0.15), 0 0 0 12px rgba(73,219,200,0.07)",
        }}
      />
    </>
  );
}

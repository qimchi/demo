"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { D, SIGNAL } from "@/lib/tokens";
import { NetworkIcon } from "@/components/ui/NetworkIcon";
import { TokenIcon } from "@/components/ui/TokenIcon";
import { CheckIcon, CopyIcon, StableyardStar } from "@/components/icons";
import { FakeQR } from "@/demos/components/FakeQR";
import { NETWORKS, networkLabel } from "@/data/networks";
import type { Network } from "@/data/tokens";
import { DEPOSIT_RECIPIENT } from "./MovementDepositWidget";
import type { SettledResult } from "./MovementDepositWidget";

// Live deposit → settled, re-skinned to the dark Lightspark language. Dark
// canvas + signature-green glow, hairline bordered surfaces, mono keys, and a
// big tabular numeral that counts up to the settled value in SIGNAL mint.

// Semantic "live / in-flight" accent — used before settlement lands.
const LIVE_BLUE = "#5AA9FF";

// Source chains we can pull funds from — reinforces the cross-chain story.
const SOURCE_CHAINS: Network[] = ["Ethereum", "Base", "Arbitrum", "Solana", "MOVE"];

// The widget bundles wallet SDKs that touch browser APIs (window), so it must
// load on the client only — never prerendered. ssr:false isn't allowed in a
// Server Component, which is why this scene is a Client Component.
const MovementDepositWidget = dynamic(() => import("./MovementDepositWidget"), {
  ssr: false,
  loading: () => <WidgetSkeleton />,
});

export default function LiveDepositScene() {
  const [status, setStatus] = useState<string | null>(null);
  const [settled, setSettled] = useState<SettledResult | null>(null);

  // Open (pay-any) deposit: the amount is unknown until settlement, so the hero
  // idles at $0.00 and counts up to the real settled value the moment it lands.
  const target = settled?.amount ?? 0;
  const displayAmount = useCountUp(target);
  const { intFmt, dec } = splitAmount(displayAmount);
  const isSettled = settled != null;

  return (
    <div
      className="h-full w-full overflow-y-auto sy-grid-bg"
      style={{
        background:
          "radial-gradient(78% 48% at 50% -10%, rgba(62,227,139,0.10) 0%, rgba(62,227,139,0) 55%), #FAFAF7",
      }}
    >
      <div className="mx-auto max-w-[1080px] px-6 md:px-8 py-10 md:py-14">
        <header className="mb-9">
          <div className="flex items-center gap-2.5">
            <StableyardStar size={20} color="#111216" />
            <span
              className="font-mono text-[11px] uppercase tracking-[0.2em]"
              style={{ color: D.faint }}
            >
              stableyard pay · live deposit
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
            <h1
              className="text-[38px] md:text-[52px] font-semibold leading-[0.98] tracking-[-0.035em]"
              style={{ color: D.text }}
            >
              Deposit USDT{" "}
              <span style={{ color: D.faint }}>on Movement.</span>
            </h1>
            <span
              className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-mono text-[11px]"
              style={{ background: D.surface, border: `1px solid ${D.line}`, color: D.dim }}
            >
              <NetworkIcon network="MOVE" size={16} />
              Movement Mainnet
              <span style={{ color: D.ghost }}>·</span>
              <TokenIcon symbol="USDT" size={14} />
              USDT
            </span>
          </div>

          <p className="mt-4 text-[15px] leading-relaxed max-w-[58ch]" style={{ color: D.dim }}>
            A live deposit flow powered by the Stableyard routing widget. Pay
            from any supported EVM, Solana, or Movement wallet — funds settle as
            USDT on Movement to the recipient below.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.1fr)_minmax(280px,360px)] gap-5 items-start">
          <div className="flex flex-col gap-5">
            {/* Arrival hero — the "funds landing" focal moment. */}
            <div
              className="rounded-2xl p-6 md:p-7"
              style={{ background: D.surface, border: `1px solid ${D.line}` }}
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className="font-mono text-[11px] uppercase tracking-[0.16em]"
                  style={{ color: D.faint }}
                >
                  Arriving to recipient
                </span>
                <StatusChip settled={isSettled} />
              </div>

              <div className="mt-4 flex items-end gap-2.5 flex-wrap">
                <div className="flex items-baseline tabular-nums leading-none text-[44px] md:text-[56px]">
                  <span
                    className="font-semibold transition-colors duration-500"
                    style={{ fontSize: "0.55em", color: D.faint }}
                  >
                    $
                  </span>
                  <span
                    className="font-semibold tracking-[-0.03em] transition-colors duration-500"
                    style={{ color: isSettled ? SIGNAL.base : D.text }}
                  >
                    {intFmt}
                  </span>
                  <span
                    className="font-semibold transition-colors duration-500"
                    style={{
                      fontSize: "0.55em",
                      color: isSettled ? SIGNAL.base : D.faint,
                      opacity: isSettled ? 0.75 : 1,
                    }}
                  >
                    .{dec}
                  </span>
                </div>
                <span
                  className="mb-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px]"
                  style={{ background: D.bg, border: `1px solid ${D.line}`, color: D.dim }}
                >
                  <TokenIcon symbol="USDT" size={13} />
                  USDT
                </span>
              </div>

              {/* Live / settled line */}
              {isSettled ? (
                <div className="mt-5 flex items-center gap-2.5">
                  <span
                    className="grid place-items-center rounded-full sy-pop flex-shrink-0"
                    style={{ width: 24, height: 24, background: SIGNAL.base, boxShadow: SIGNAL.glow }}
                  >
                    <CheckIcon size={14} style={{ color: SIGNAL.text }} />
                  </span>
                  <span className="text-[13px]" style={{ color: D.dim }}>
                    Settled ·{" "}
                    <span className="font-mono" style={{ color: D.text }}>
                      {settled!.sessionId.slice(0, 12)}…
                    </span>
                  </span>
                  <CopyButton value={settled!.sessionId} label="Copy session id" />
                </div>
              ) : (
                <div className="mt-5 flex items-center gap-2.5">
                  <span className="relative flex h-2.5 w-2.5">
                    <span
                      className="absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping"
                      style={{ background: LIVE_BLUE }}
                    />
                    <span
                      className="relative inline-flex rounded-full h-2.5 w-2.5"
                      style={{ background: LIVE_BLUE }}
                    />
                  </span>
                  <span className="text-[13px]" style={{ color: D.dim }}>
                    Live on Movement — watching for your deposit
                  </span>
                </div>
              )}
            </div>

            {/* Widget panel */}
            <div
              className="rounded-2xl p-6 md:p-7"
              style={{ background: D.surface, border: `1px solid ${D.line}` }}
            >
              <div className="flex items-center justify-between gap-3 mb-5">
                <span
                  className="font-mono text-[11px] uppercase tracking-[0.16em]"
                  style={{ color: D.faint }}
                >
                  Pay from any chain
                </span>
                <div className="flex items-center">
                  {SOURCE_CHAINS.map((n, i) => (
                    <span
                      key={n}
                      className="rounded-full"
                      style={{
                        marginLeft: i === 0 ? 0 : -6,
                        boxShadow: `0 0 0 2px ${D.surface}`,
                      }}
                      title={networkLabel(n)}
                    >
                      <NetworkIcon network={n} size={20} />
                    </span>
                  ))}
                </div>
              </div>
              <MovementDepositWidget
                onStatusChange={setStatus}
                onSettled={setSettled}
              />
            </div>
          </div>

          <aside
            className="rounded-2xl p-5 flex flex-col gap-5"
            style={{ background: D.surface, border: `1px solid ${D.line}` }}
          >
            {/* Live status stepper */}
            <div>
              <h3
                className="font-mono text-[11px] uppercase tracking-[0.16em] mb-4"
                style={{ color: D.faint }}
              >
                Live status
              </h3>
              <Stepper status={status} settled={isSettled} />
            </div>

            {/* Recipient: QR medallion + copyable chip */}
            <div className="pt-5" style={{ borderTop: `1px solid ${D.line}` }}>
              <h3
                className="font-mono text-[11px] uppercase tracking-[0.16em] mb-3"
                style={{ color: D.faint }}
              >
                Recipient
              </h3>
              <div className="flex flex-col items-center gap-3">
                <div
                  className="rounded-2xl p-3.5"
                  style={{ background: D.bg, border: `1px solid ${D.line}` }}
                >
                  <FakeQR
                    seed={DEPOSIT_RECIPIENT}
                    size={124}
                    fgColor="#0A0B0E"
                    bgColor={D.bg}
                    quiet={false}
                    logo={{ src: NETWORKS.MOVE.logo, size: 26 }}
                  />
                </div>
                <span className="font-mono text-[11px]" style={{ color: D.faint }}>
                  Scan to pay this address
                </span>
                <RecipientChip address={DEPOSIT_RECIPIENT} />
              </div>
            </div>

            {/* Settlement meta */}
            <div className="pt-5" style={{ borderTop: `1px solid ${D.line}` }}>
              <h3
                className="font-mono text-[11px] uppercase tracking-[0.16em] mb-2.5"
                style={{ color: D.faint }}
              >
                Settlement
              </h3>
              <div className="text-xs">
                <Row
                  label="Token"
                  value={
                    <span className="inline-flex items-center gap-1.5">
                      <TokenIcon symbol="USDT" size={14} />
                      USDT
                    </span>
                  }
                />
                <Row
                  label="Network"
                  value={
                    <span className="inline-flex flex-col items-end gap-0.5">
                      <span className="inline-flex items-center gap-1.5">
                        <NetworkIcon network="MOVE" size={14} />
                        {networkLabel("MOVE")}
                      </span>
                      <span className="font-mono text-[11px]" style={{ color: D.faint }}>
                        Chain ID 10002
                      </span>
                    </span>
                  }
                />
              </div>
            </div>
          </aside>
        </div>

        <footer
          className="mt-10 flex items-center justify-center gap-1.5 font-mono text-[11px]"
          style={{ color: D.faint }}
        >
          <StableyardStar size={13} color="#111216" />
          <span>
            Powered by <span style={{ color: D.dim, fontWeight: 600 }}>stableyard</span>
          </span>
        </footer>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero status chip                                                    */
/* ------------------------------------------------------------------ */

function StatusChip({ settled }: { settled: boolean }) {
  const c = settled ? SIGNAL.base : LIVE_BLUE;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em]"
      style={{ color: c, background: `${c}14`, border: `1px solid ${c}33` }}
    >
      <span className="relative flex h-1.5 w-1.5">
        {!settled && (
          <span
            className="absolute inline-flex h-full w-full rounded-full animate-ping"
            style={{ background: c, opacity: 0.7 }}
          />
        )}
        <span className="relative inline-flex rounded-full h-1.5 w-1.5" style={{ background: c }} />
      </span>
      {settled ? "Settled" : "Live"}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Status stepper                                                      */
/* ------------------------------------------------------------------ */

const STEPS = ["Detected", "Accepted", "Settled"] as const;

// Map the widget's SessionStatus stream onto the 3-step stepper.
function mapStatus(status: string | null, settled: boolean) {
  if (settled) return { doneUpTo: 2, active: -1 };
  switch (status) {
    case "routing":
    case "confirming":
      return { doneUpTo: 0, active: 1 };
    case "settled":
      return { doneUpTo: 2, active: -1 };
    case "pending":
    default:
      // idle / open / pending — actively listening for the deposit.
      return { doneUpTo: -1, active: 0 };
  }
}

function Stepper({
  status,
  settled,
}: {
  status: string | null;
  settled: boolean;
}) {
  const { doneUpTo, active } = mapStatus(status, settled);
  // Fixed 20px tracks for the nodes with 1fr connectors between them; a CSS grid
  // keeps node centers stable while the wider labels overflow-center underneath.
  return (
    <div
      className="grid"
      style={{
        gridTemplateColumns: "20px 1fr 20px 1fr 20px",
        alignItems: "center",
        rowGap: 8,
      }}
    >
      {/* Row 1: nodes + connectors */}
      {STEPS.map((label, i) => {
        const done = i <= doneUpTo;
        const isActive = i === active;
        return (
          <Fragment key={label}>
            <StepNode state={done ? "done" : isActive ? "active" : "pending"} />
            {i < STEPS.length - 1 && (
              <div
                className="h-0.5 rounded-full"
                style={{
                  marginInline: 3,
                  background: settled || i <= doneUpTo ? SIGNAL.base : D.lineHi,
                  transition: "background 300ms ease",
                }}
              />
            )}
          </Fragment>
        );
      })}
      {/* Row 2: labels aligned under each node */}
      {STEPS.map((label, i) => {
        const reached = i <= doneUpTo || i === active;
        return (
          <span
            key={`${label}-label`}
            className="font-mono text-[11px] whitespace-nowrap"
            style={{
              gridRow: 2,
              gridColumn: i * 2 + 1,
              justifySelf: "center",
              color: reached ? D.text : D.faint,
            }}
          >
            {label}
          </span>
        );
      })}
    </div>
  );
}

function StepNode({ state }: { state: "done" | "active" | "pending" }) {
  if (state === "done") {
    return (
      <span
        className="grid place-items-center rounded-full sy-pop"
        style={{ width: 20, height: 20, background: SIGNAL.base, boxShadow: SIGNAL.glow }}
      >
        <CheckIcon size={12} style={{ color: SIGNAL.text }} />
      </span>
    );
  }
  if (state === "active") {
    return (
      <span
        className="grid place-items-center rounded-full"
        style={{
          width: 20,
          height: 20,
          background: LIVE_BLUE,
          boxShadow: `0 0 0 3px ${LIVE_BLUE}29`,
        }}
      >
        <span
          className="rounded-full animate-pulse"
          style={{ width: 7, height: 7, background: "#FAFAF7" }}
        />
      </span>
    );
  }
  return (
    <span
      className="rounded-full"
      style={{ width: 20, height: 20, background: "transparent", border: `2px solid ${D.lineActive}` }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Loading skeleton                                                    */
/* ------------------------------------------------------------------ */

function WidgetSkeleton() {
  return (
    <div className="h-[420px] flex flex-col items-center justify-center gap-5">
      <span
        className="rounded-full animate-spin"
        style={{
          width: 24,
          height: 24,
          border: `2.5px solid ${D.lineHi}`,
          borderTopColor: SIGNAL.base,
        }}
      />
      <span className="font-mono text-[12px]" style={{ color: D.dim }}>
        Connecting to Movement…
      </span>
      <div className="w-full max-w-[280px] flex flex-col gap-2.5 mt-1">
        <div className="h-9 rounded-lg animate-pulse" style={{ background: D.raised }} />
        <div className="h-9 rounded-lg animate-pulse" style={{ background: D.raised, width: "85%" }} />
        <div className="h-9 rounded-lg animate-pulse" style={{ background: D.raised, width: "60%" }} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div
      className="flex justify-between items-center py-2.5 first:pt-0 last:pb-0"
      style={{ borderTop: `1px solid ${D.line}` }}
    >
      <span className="font-mono text-[11px]" style={{ color: D.faint }}>{label}</span>
      <span className="tabular-nums font-medium" style={{ color: D.text }}>{value}</span>
    </div>
  );
}

// Count a value up to `target` (0 → amount) over ~900ms. Uses rAF with an
// ease-out cubic that matches the shared EASE curve (cubic-bezier(0.22,1,0.36,1));
// no new dependency. Respects reduced-motion by snapping to the target.
function useCountUp(target: number, durationMs = 900) {
  const [value, setValue] = useState(target);
  const rafRef = useRef<number | null>(null);
  const valueRef = useRef(target);

  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce || target === valueRef.current) {
      valueRef.current = target;
      setValue(target);
      return;
    }

    const from = valueRef.current;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3); // ≈ EASE
      const next = from + (target - from) * eased;
      valueRef.current = next;
      setValue(next);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, [target, durationMs]);

  return value;
}

function splitAmount(v: number) {
  const [intPart, dec] = v.toFixed(2).split(".");
  const intFmt = Number(intPart).toLocaleString("en-US");
  return { intFmt, dec };
}

function truncateAddr(addr: string) {
  return `${addr.slice(0, 6)}…${addr.slice(-5)}`;
}

function copyText(value: string) {
  navigator.clipboard?.writeText(value).catch(() => {});
}

// Icon-only copy affordance with a transient check on success.
function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  function copy() {
    copyText(value);
    setCopied(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <button
      onClick={copy}
      aria-label={label}
      className="grid place-items-center rounded-md transition-colors"
      style={{ width: 24, height: 24, color: D.faint }}
      onMouseEnter={(e) => {
        e.currentTarget.style.color = D.text;
        e.currentTarget.style.background = D.raised;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.color = D.faint;
        e.currentTarget.style.background = "transparent";
      }}
    >
      {copied ? (
        <CheckIcon size={13} style={{ color: SIGNAL.base }} />
      ) : (
        <CopyIcon size={13} />
      )}
    </button>
  );
}

// Truncated, copyable recipient chip (mono order-id treatment).
function RecipientChip({ address }: { address: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  function copy() {
    copyText(address);
    setCopied(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <button
      onClick={copy}
      title={address}
      aria-label={`Copy recipient address ${address}`}
      className="group w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 transition-colors"
      style={{ background: D.bg, border: `1px solid ${D.line}` }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = D.lineActive)}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = D.line)}
    >
      <span className="font-mono text-[12px]" style={{ color: D.dim }}>
        {truncateAddr(address)}
      </span>
      <span
        className="grid place-items-center rounded-md flex-shrink-0"
        style={{ width: 24, height: 24, color: D.faint }}
      >
        {copied ? (
          <CheckIcon size={13} style={{ color: SIGNAL.base }} />
        ) : (
          <CopyIcon size={13} />
        )}
      </span>
    </button>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { D, SIGNAL, TILE } from "@/lib/tokens";
import { TokenIcon } from "@/components/ui/TokenIcon";
import { NetworkIcon } from "@/components/ui/NetworkIcon";
import { CheckIcon, CopyIcon, DepositIcon } from "@/components/icons";
import {
  TOKEN_NETWORKS,
  fakeAddress,
  type Network,
  type TokenSymbol,
} from "@/data/tokens";
import { networkLabel, NETWORKS } from "@/data/networks";
import { useSpeed } from "@/context/DemoContext";
import { wait } from "@/utils/timing";
import { FakeQR } from "../components/FakeQR";

// Pay-on-address receive flow, expressed as a dark settlement CONSOLE (matching
// tap-to-settle): a bordered two-tone frame with a big tabular amount, a
// light-on-dark QR medallion, a mono address, and a live event ledger driven by
// the awaiting → confirming → settled state machine with SIGNAL progress.

type Stage = "idle" | "awaiting" | "confirming" | "confirmed" | "settled";

const FEE_PCT = 0.01;

// Semantic "pending / inbound" blue — the same accent the suite uses elsewhere
// (tap-to-settle). SIGNAL mint stays reserved for confirm/settle moments.
const BLUE = "#5AA9FF";

// Confirmation targets per network — turns the progress bar into a real
// "N of M confirmations" readout instead of a bare percentage.
const CONFIRM_TARGET: Record<Network, number> = {
  Solana: 1,
  MOVE: 1,
  Base: 3,
  Arbitrum: 4,
  Polygon: 8,
  Ethereum: 12,
  BNB: 15,
  Tron: 20,
};

// Per-stage ledger tone: blue while inbound/confirming, mint once final/settled.
const LEDGER_TONE: Record<
  "awaiting" | "confirming" | "confirmed" | "settled",
  string
> = {
  awaiting: BLUE,
  confirming: BLUE,
  confirmed: SIGNAL.base,
  settled: SIGNAL.base,
};

// Mono eyebrow / key label — color applied inline from the D ramp at each use.
const LABEL = "font-mono text-[10px] uppercase tracking-[0.18em]";

export default function DepositsScene() {
  const [stage, setStage] = useState<Stage>("idle");
  const [amount, setAmount] = useState("50.00");
  const [token, setToken] = useState<TokenSymbol>("USDT");
  const [network, setNetwork] = useState<Network>("Base");
  const [progress, setProgress] = useState(0);
  const speed = useSpeed();

  const networks = TOKEN_NETWORKS[token];
  const address = useMemo(() => fakeAddress(network), [network]);

  // Keep network valid when token changes.
  useEffect(() => {
    if (!networks.includes(network)) setNetwork(networks[0]);
  }, [networks, network]);

  // Auto-start: if the user doesn't tap Generate within 5s, kick it off.
  useEffect(() => {
    if (stage !== "idle") return;
    const t = window.setTimeout(() => start(), 5000);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  // Drive the state machine once we leave idle.
  useEffect(() => {
    if (stage === "idle") return;
    const ac = new AbortController();
    (async () => {
      try {
        if (stage === "awaiting") {
          await wait(2800, speed, ac.signal);
          setStage("confirming");
          return;
        }
        if (stage === "confirming") {
          // animate progress 0 → 100 across the network's typical confirm time
          const totalMs = NETWORKS[network].approxConfirmSeconds * 1000;
          const ticks = 24;
          for (let i = 1; i <= ticks; i++) {
            await wait(totalMs / ticks, speed, ac.signal);
            setProgress(Math.round((i / ticks) * 100));
          }
          setStage("confirmed");
          return;
        }
        if (stage === "confirmed") {
          await wait(1400, speed, ac.signal);
          setStage("settled");
        }
      } catch {
        // aborted on unmount — fine
      }
    })();
    return () => ac.abort();
  }, [stage, speed, network]);

  function start() {
    setProgress(0);
    setStage("awaiting");
  }

  const amountNumber = Number(amount.replace(/[^0-9.]/g, "")) || 0;
  const fee = amountNumber * FEE_PCT;
  const net = amountNumber - fee;

  return (
    <div
      className="h-full w-full overflow-y-auto sy-grid-bg"
      style={{
        background:
          "radial-gradient(70% 45% at 78% -8%, rgba(62,227,139,0.09) 0%, rgba(62,227,139,0) 55%), #FAFAF7",
      }}
    >
      <div className="mx-auto max-w-[1080px] px-6 md:px-8 py-10 md:py-14 flex flex-col gap-9">
        <SceneHeader />

        {/* Console frame — one hairline-bordered surface, two-tone columns */}
        <div
          className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)] overflow-hidden rounded-2xl"
          style={{ border: `1px solid ${D.line}`, background: D.surface }}
        >
          {/* LEFT — request form (idle) or live address card */}
          <div
            className="p-6 md:p-8 border-b lg:border-b-0 lg:border-r"
            style={{ background: D.surface, borderColor: D.line }}
          >
            {stage === "idle" ? (
              <RequestForm
                amount={amount}
                setAmount={setAmount}
                token={token}
                setToken={setToken}
                network={network}
                setNetwork={setNetwork}
                onGenerate={start}
              />
            ) : (
              <AddressCard
                stage={stage}
                amount={amountNumber}
                token={token}
                network={network}
                address={address}
                progress={progress}
              />
            )}
          </div>

          {/* RIGHT — live event ledger + receipt */}
          <Timeline
            stage={stage}
            amount={amountNumber}
            net={net}
            fee={fee}
            token={token}
            network={network}
          />
        </div>
      </div>
    </div>
  );
}

function SceneHeader() {
  return (
    <header className="flex flex-col">
      <div className="flex items-center gap-2.5">
        <span
          className="w-9 h-9 rounded-[11px] flex items-center justify-center text-white flex-shrink-0"
          style={{
            background: TILE.cyan,
            boxShadow:
              "inset 0 1px 0 rgba(255,255,255,0.25), 0 6px 16px -6px rgba(0,0,0,0.6)",
          }}
        >
          <DepositIcon size={18} />
        </span>
        <span
          className="font-mono text-[11px] uppercase tracking-[0.2em]"
          style={{ color: D.faint }}
        >
          stableyard pay · pay on address
        </span>
      </div>
      <h1
        className="mt-5 text-[38px] md:text-[52px] font-semibold leading-[0.98] tracking-[-0.035em]"
        style={{ color: D.text }}
      >
        From address to settled.{" "}
        <span style={{ color: D.faint }}>On-chain.</span>
      </h1>
      <p
        className="mt-4 text-[15px] leading-relaxed max-w-[56ch]"
        style={{ color: D.dim }}
      >
        Generate a one-time deposit address. Funds arrive directly from any
        wallet or exchange — settlement happens automatically, with no card
        networks and no chargebacks.
      </p>
    </header>
  );
}

/* ───── Idle: request form ───── */

function RequestForm({
  amount,
  setAmount,
  token,
  setToken,
  network,
  setNetwork,
  onGenerate,
}: {
  amount: string;
  setAmount: (v: string) => void;
  token: TokenSymbol;
  setToken: (t: TokenSymbol) => void;
  network: Network;
  setNetwork: (n: Network) => void;
  onGenerate: () => void;
}) {
  const networks = TOKEN_NETWORKS[token];
  const tokens: TokenSymbol[] = ["USDT", "USDC", "PYUSD", "USDG", "DAI", "EURC"];
  const [focused, setFocused] = useState(false);
  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        onGenerate();
      }}
    >
      {/* Amount */}
      <div>
        <label className={LABEL} style={{ color: D.faint }}>
          Amount due
        </label>
        <div
          className="mt-2 flex items-baseline gap-2 rounded-xl px-4 py-3 transition-colors"
          style={{
            background: D.bg,
            border: `1px solid ${focused ? SIGNAL.ring : D.line}`,
          }}
        >
          <span
            className="tabular-nums font-semibold"
            style={{ color: D.faint, fontSize: 24 }}
          >
            $
          </span>
          <input
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className="tabular-nums font-semibold bg-transparent outline-none w-44"
            style={{
              color: D.text,
              fontSize: 38,
              letterSpacing: "-0.03em",
              caretColor: SIGNAL.base,
            }}
            aria-label="Amount in USD"
          />
          <span
            className="ml-auto font-mono text-[11px]"
            style={{ color: D.faint }}
          >
            USD
          </span>
        </div>
      </div>

      {/* Accept in */}
      <div>
        <label className={`${LABEL} mb-2 block`} style={{ color: D.faint }}>
          Accept in
        </label>
        <div className="flex flex-wrap gap-1.5">
          {tokens.map((t) => {
            const selected = token === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setToken(t)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-medium transition-colors sy-focus-ring"
                style={
                  selected
                    ? {
                        background: SIGNAL.soft,
                        color: SIGNAL.base,
                        border: `1px solid ${SIGNAL.ring}`,
                      }
                    : {
                        background: D.surface2,
                        color: D.dim,
                        border: `1px solid ${D.line}`,
                      }
                }
              >
                <TokenIcon symbol={t} size={18} />
                {t}
              </button>
            );
          })}
        </div>
      </div>

      {/* Network */}
      <div>
        <label className={`${LABEL} mb-2 block`} style={{ color: D.faint }}>
          Network
        </label>
        <div className="flex flex-col gap-2">
          {networks.map((n) => {
            const selected = network === n;
            return (
              <button
                key={n}
                type="button"
                onClick={() => setNetwork(n)}
                className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors sy-focus-ring"
                style={
                  selected
                    ? { background: SIGNAL.soft, border: `1px solid ${SIGNAL.ring}` }
                    : { background: D.bg, border: `1px solid ${D.line}` }
                }
                onMouseEnter={(e) => {
                  if (!selected) e.currentTarget.style.borderColor = D.lineHi;
                }}
                onMouseLeave={(e) => {
                  if (!selected) e.currentTarget.style.borderColor = D.line;
                }}
              >
                <NetworkIcon network={n} size={22} />
                <span
                  className="flex-1 min-w-0 text-[13px] font-medium"
                  style={{ color: D.text }}
                >
                  {networkLabel(n)}
                </span>
                {selected ? (
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: SIGNAL.base, color: SIGNAL.text }}
                  >
                    <CheckIcon size={13} />
                  </span>
                ) : (
                  <span
                    className="font-mono text-[11px] tabular-nums flex-shrink-0"
                    style={{ color: D.faint }}
                  >
                    ~{NETWORKS[n].approxConfirmSeconds}s
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* CTA */}
      <div className="pt-1">
        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg font-semibold text-[14px] py-3 transition-[filter] sy-focus-ring"
          style={{ background: SIGNAL.base, color: SIGNAL.text, boxShadow: SIGNAL.glow }}
          onMouseEnter={(e) => (e.currentTarget.style.filter = "brightness(1.06)")}
          onMouseLeave={(e) => (e.currentTarget.style.filter = "brightness(1)")}
        >
          Generate payment address
        </button>
        <p className="mt-2.5 font-mono text-[11px]" style={{ color: D.faint }}>
          Demo auto-starts in a few seconds — or generate now.
        </p>
      </div>
    </form>
  );
}

/* ───── Active: address + status card ───── */

function AddressCard({
  stage,
  amount,
  token,
  network,
  address,
  progress,
}: {
  stage: Stage;
  amount: number;
  token: TokenSymbol;
  network: Network;
  address: string;
  progress: number;
}) {
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | null>(null);

  function copy() {
    navigator.clipboard?.writeText(address).catch(() => {});
    setCopied(true);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row gap-6">
        {/* QR — light-on-dark medallion */}
        <div className="flex-shrink-0 mx-auto sm:mx-0">
          <div
            className="relative rounded-2xl p-4"
            style={{ background: D.bg, border: `1px solid ${D.line}` }}
          >
            <FakeQR
              seed={address}
              size={164}
              fgColor="#0A0B0E"
              bgColor="#FFFFFF"
              quiet={false}
            />
            <div
              className="absolute inset-0 flex items-center justify-center"
              aria-hidden
            >
              <span
                className="w-11 h-11 rounded-full flex items-center justify-center"
                style={{
                  background: D.surface2,
                  border: `1px solid ${D.lineHi}`,
                  boxShadow: `0 0 0 4px ${D.bg}`,
                }}
              >
                <TokenIcon symbol={token} size={24} />
              </span>
            </div>
          </div>
          <p
            className="mt-2.5 text-center font-mono text-[10px] uppercase tracking-[0.16em]"
            style={{ color: D.ghost }}
          >
            scan to pay
          </p>
        </div>

        {/* Amount + address */}
        <div className="flex-1 min-w-0 flex flex-col gap-4">
          <div>
            <div className={LABEL} style={{ color: D.faint }}>
              Amount due
            </div>
            <div className="mt-1 flex items-baseline gap-x-2 gap-y-1 flex-wrap">
              <span
                className="tabular-nums font-semibold tracking-[-0.03em]"
                style={{ fontSize: 34, color: D.text }}
              >
                <span style={{ color: D.faint, fontSize: 22 }}>$</span>
                {amount.toFixed(2)}
              </span>
              <span
                className="inline-flex items-center gap-1.5 font-mono text-[11px]"
                style={{ color: D.faint }}
              >
                <TokenIcon symbol={token} size={14} />
                {token}
                <span style={{ color: D.ghost }}>·</span>
                <NetworkIcon network={network} size={12} />
                {networkLabel(network)}
              </span>
            </div>
          </div>

          <div>
            <div className={`${LABEL} mb-1.5`} style={{ color: D.faint }}>
              Receiving address
            </div>
            <button
              onClick={copy}
              className="group w-full flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 transition-colors text-left sy-focus-ring"
              style={{ background: D.bg, border: `1px solid ${D.line}` }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = D.lineHi)}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = D.line)}
            >
              <span
                className="font-mono text-[12px] truncate"
                style={{ color: D.dim }}
              >
                {address}
              </span>
              <span
                className="flex items-center gap-1 font-mono text-[11px] flex-shrink-0"
                style={{ color: copied ? SIGNAL.base : D.faint }}
              >
                {copied ? (
                  <>
                    <CheckIcon size={12} /> copied
                  </>
                ) : (
                  <>
                    <CopyIcon size={12} /> copy
                  </>
                )}
              </span>
            </button>

            {/* Network-match safety banner — the credibility-defining line
                every real receive screen carries. */}
            <div
              className="mt-2 flex items-start gap-2 rounded-lg px-3 py-2"
              style={{ background: `${BLUE}14`, border: `1px solid ${BLUE}33` }}
            >
              <span className="mt-px flex-shrink-0" style={{ color: BLUE }}>
                <InfoGlyph size={13} />
              </span>
              <p className="text-[11px] leading-snug" style={{ color: D.dim }}>
                Only send {token} on {networkLabel(network)} to this address.
                Other assets may be lost.
              </p>
            </div>
          </div>
        </div>
      </div>

      <StatusBlock stage={stage} progress={progress} network={network} />
    </div>
  );
}

function StatusBlock({
  stage,
  progress,
  network,
}: {
  stage: Stage;
  progress: number;
  network: Network;
}) {
  if (stage === "awaiting") {
    return (
      <div
        className="rounded-xl px-3.5 py-3 flex items-center gap-3"
        style={{ background: D.surface2, border: `1px solid ${D.line}` }}
      >
        <span className="relative flex items-center justify-center h-8 w-8 flex-shrink-0">
          <span
            className="absolute inline-flex h-8 w-8 rounded-full animate-ping"
            style={{ background: BLUE, opacity: 0.16 }}
          />
          <span className="relative inline-flex">
            <NetworkIcon network={network} size={26} />
          </span>
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold" style={{ color: D.text }}>
            Awaiting payment
          </p>
          <p className="font-mono text-[11px]" style={{ color: D.faint }}>
            Typically confirms in ~{NETWORKS[network].approxConfirmSeconds}s on{" "}
            {networkLabel(network)}.
          </p>
        </div>
        <StatusChip tone={BLUE}>LIVE</StatusChip>
      </div>
    );
  }

  if (stage === "confirming") {
    const target = CONFIRM_TARGET[network];
    const done = Math.min(target, Math.round((progress / 100) * target));
    return (
      <div
        className="rounded-xl px-3.5 py-3"
        style={{ background: D.surface2, border: `1px solid ${D.line}` }}
      >
        <div className="flex items-center gap-3 mb-2.5">
          <span
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{ background: SIGNAL.base, boxShadow: `0 0 8px ${SIGNAL.base}` }}
          />
          <p className="text-[12px] font-semibold flex-1" style={{ color: D.text }}>
            Confirming on {networkLabel(network)} · {done} of {target}{" "}
            confirmations
          </p>
          <span
            className="font-mono text-[11px] tabular-nums flex-shrink-0"
            style={{ color: D.dim }}
          >
            {progress}%
          </span>
        </div>
        <div
          className="h-2 rounded-full overflow-hidden"
          style={{ background: D.raised }}
        >
          <div
            className="h-full rounded-full transition-[width] duration-200 ease-out"
            style={{
              width: `${progress}%`,
              backgroundImage: `linear-gradient(90deg, ${SIGNAL.deep}, ${SIGNAL.base})`,
              boxShadow: `0 0 10px ${SIGNAL.ring}`,
            }}
          />
        </div>
      </div>
    );
  }

  if (stage === "confirmed" || stage === "settled") {
    const settled = stage === "settled";
    return (
      <div
        className="sy-pop rounded-xl px-3.5 py-3 flex items-center gap-3"
        style={{
          background: SIGNAL.soft,
          border: `1px solid ${SIGNAL.ring}`,
          boxShadow: settled ? SIGNAL.glow : undefined,
        }}
      >
        <span
          className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
          style={{
            background: SIGNAL.base,
            color: SIGNAL.text,
            boxShadow: `0 0 0 4px ${SIGNAL.soft}`,
          }}
        >
          <CheckIcon size={16} />
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold" style={{ color: D.text }}>
            {settled ? "Settled to your wallet" : "Payment received"}
          </p>
          <p className="font-mono text-[11px]" style={{ color: D.faint }}>
            {settled
              ? "Spendable now — receipt available."
              : "Funds confirmed on-chain. Settling now…"}
          </p>
        </div>
        <StatusChip tone={SIGNAL.base}>{settled ? "SETTLED" : "CONFIRMED"}</StatusChip>
      </div>
    );
  }

  return null;
}

/* Small dark mono status chip (replaces the light Pill on dark). */
function StatusChip({
  tone,
  children,
}: {
  tone: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded flex-shrink-0"
      style={{ color: tone, background: `${tone}14`, border: `1px solid ${tone}33` }}
    >
      <span
        className="w-1 h-1 rounded-full"
        style={{ background: tone }}
        aria-hidden
      />
      {children}
    </span>
  );
}

/* ───── Right column: live event ledger + receipt ───── */

function Timeline({
  stage,
  amount,
  net,
  fee,
  token,
  network,
}: {
  stage: Stage;
  amount: number;
  net: number;
  fee: number;
  token: TokenSymbol;
  network: Network;
}) {
  const events: { id: Stage; code: string; label: string; sublabel: string }[] = [
    { id: "awaiting", code: "address.ready", label: "Address generated", sublabel: "Ready to receive" },
    { id: "confirming", code: "chain.detected", label: "Payment detected", sublabel: `Inbound on ${networkLabel(network)}` },
    { id: "confirmed", code: "chain.confirmed", label: "Funds confirmed", sublabel: "Final on-chain" },
    { id: "settled", code: "wallet.settled", label: "Settled to wallet", sublabel: "Available now" },
  ];

  const order: Stage[] = ["idle", "awaiting", "confirming", "confirmed", "settled"];
  const reachedIdx = order.indexOf(stage);

  // Deterministic txn tag (no Math.random / Date.now in render → hydration-safe).
  const txnId = (network + token).replace(/[^A-Za-z0-9]/g, "").slice(0, 6).toUpperCase();

  // Timestamp each stage transition + a slow tick so the log reads as a
  // real-time feed ("now", "0.4s ago") rather than a static checklist.
  const [stamps, setStamps] = useState<Partial<Record<Stage, number>>>({});
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (stage === "idle") {
      setStamps({});
      return;
    }
    setStamps((prev) => (prev[stage] ? prev : { ...prev, [stage]: Date.now() }));
  }, [stage]);
  useEffect(() => {
    if (stage === "idle" || stage === "settled") return;
    const t = window.setInterval(() => setNow(Date.now()), 300);
    return () => window.clearInterval(t);
  }, [stage]);

  function rel(id: Stage, active: boolean): string {
    const s = stamps[id];
    if (!s) return "";
    if (active) return "now";
    const d = (now - s) / 1000;
    if (d < 0.4) return "now";
    if (d < 10) return `${d.toFixed(1)}s ago`;
    return `${Math.round(d)}s ago`;
  }

  return (
    <aside className="p-6 md:p-8 flex flex-col gap-6" style={{ background: D.bg }}>
      {/* Ledger header */}
      <div className="flex items-center justify-between">
        <span
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em]"
          style={{ color: D.faint }}
        >
          <span className="relative flex h-1.5 w-1.5">
            <span
              className="absolute inline-flex h-full w-full rounded-full animate-ping"
              style={{ background: SIGNAL.base, opacity: 0.7 }}
            />
            <span
              className="relative inline-flex rounded-full h-1.5 w-1.5"
              style={{ background: SIGNAL.base }}
            />
          </span>
          payment events
        </span>
        <span className="font-mono text-[11px]" style={{ color: D.ghost }}>
          rcv·{txnId}
        </span>
      </div>

      {/* Event ledger — mono keys, spine + progressive fill */}
      <div className="relative">
        {events.map((e, i) => {
          const reached = reachedIdx >= order.indexOf(e.id);
          const active = stage === e.id;
          const isLast = i === events.length - 1;
          const nextReached =
            !isLast && reachedIdx >= order.indexOf(events[i + 1].id);
          const c = LEDGER_TONE[e.id as keyof typeof LEDGER_TONE];
          const stamp = rel(e.id, active);
          return (
            <div key={e.id} className="flex gap-3.5">
              {/* spine + node */}
              <div className="flex flex-col items-center">
                <span
                  className="relative mt-1 flex items-center justify-center flex-shrink-0"
                  style={{ width: 12, height: 12 }}
                >
                  {active && (
                    <span
                      className="absolute inline-flex rounded-full animate-ping"
                      style={{ width: 12, height: 12, background: c, opacity: 0.5 }}
                    />
                  )}
                  <span
                    className="rounded-full transition-all duration-300"
                    style={{
                      width: 10,
                      height: 10,
                      background: reached ? c : "transparent",
                      border: reached ? "none" : `2px solid ${D.lineActive}`,
                      boxShadow: reached ? `0 0 0 4px ${c}22` : "none",
                    }}
                  />
                </span>
                {!isLast && (
                  <span
                    className="relative w-px flex-1 my-1"
                    style={{ background: D.lineHi, minHeight: 24 }}
                  >
                    <span
                      className={`absolute inset-0 ${nextReached ? "sy-draw-y" : ""}`}
                      style={{
                        background: nextReached ? c : "transparent",
                        transformOrigin: "top",
                      }}
                    />
                  </span>
                )}
              </div>

              {/* content */}
              <div
                className={`flex-1 pb-5 transition-opacity duration-300 ${
                  reached ? "opacity-100" : "opacity-40"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className="font-mono text-[11px]"
                    style={{ color: reached ? c : D.faint }}
                  >
                    {e.code}
                  </span>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {active && (
                      <span
                        className="inline-flex items-center gap-1 font-mono text-[10px]"
                        style={{ color: c }}
                      >
                        <span
                          className="w-1 h-1 rounded-full animate-pulse"
                          style={{ background: c }}
                        />
                        LIVE
                      </span>
                    )}
                    {reached && stamp && (
                      <span
                        className="font-mono text-[10px] tabular-nums"
                        style={{ color: D.ghost }}
                      >
                        {stamp}
                      </span>
                    )}
                  </div>
                </div>
                <p
                  className="mt-1 text-[14px] font-medium"
                  style={{ color: reached ? D.text : D.faint }}
                >
                  {e.label}
                </p>
                <p className="text-[12px]" style={{ color: D.faint }}>
                  {e.sublabel}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Receipt */}
      <div className="pt-5" style={{ borderTop: `1px solid ${D.line}` }}>
        <h3 className={`${LABEL} mb-3`} style={{ color: D.faint }}>
          Receipt
        </h3>
        <div className="space-y-2.5 text-[12px]">
          <ReceiptRow
            label="Token"
            value={
              <span
                className="inline-flex items-center gap-1.5"
                style={{ color: D.dim }}
              >
                <TokenIcon symbol={token} size={14} />
                {token}
              </span>
            }
          />
          <ReceiptRow
            label="Network"
            value={
              <span
                className="inline-flex items-center gap-1.5"
                style={{ color: D.dim }}
              >
                <NetworkIcon network={network} size={14} />
                {networkLabel(network)}
              </span>
            }
          />
          <ReceiptRow label="Amount" value={`$${amount.toFixed(2)}`} />
          <ReceiptRow
            label={`Fee (${(FEE_PCT * 100).toFixed(1)}%)`}
            value={`-$${fee.toFixed(2)}`}
            muted
          />
          <div
            className="pt-2.5 flex justify-between items-center"
            style={{ borderTop: `1px solid ${D.line}` }}
          >
            <span
              className={`${LABEL} ${
                stage === "settled" ? "-mx-2 px-2 py-1 rounded-md" : ""
              }`}
              style={{
                color: D.faint,
                background: stage === "settled" ? SIGNAL.soft : undefined,
              }}
            >
              Net received
            </span>
            <span
              className="inline-flex items-center gap-1.5 tabular-nums font-semibold"
              style={{
                fontSize: 17,
                color: stage === "settled" ? SIGNAL.base : D.dim,
              }}
            >
              {stage === "settled" && <CheckIcon size={13} />}${net.toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}

function ReceiptRow({
  label,
  value,
  muted,
}: {
  label: string;
  value: React.ReactNode;
  muted?: boolean;
}) {
  return (
    <div className="flex justify-between items-center">
      <span style={{ color: D.faint }}>{label}</span>
      <span
        className="tabular-nums"
        style={{ color: muted ? D.ghost : D.dim, fontWeight: muted ? 400 : 500 }}
      >
        {value}
      </span>
    </div>
  );
}

function InfoGlyph({ size = 13, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.8" />
      <path d="M12 11v5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="7.75" r="1.15" fill={color} />
    </svg>
  );
}

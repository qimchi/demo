"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BRAND, SHADOW } from "@/lib/tokens";
import { TokenIcon } from "@/components/ui/TokenIcon";
import { NetworkIcon } from "@/components/ui/NetworkIcon";
import { Pill } from "@/components/ui/Pill";
import { Button } from "@/components/ui/Button";
import { CheckIcon, CopyIcon } from "@/components/icons";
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

type Stage = "idle" | "awaiting" | "confirming" | "confirmed" | "settled";

const FEE_PCT = 0.01;

export default function DepositsScene() {
  const [stage, setStage] = useState<Stage>("idle");
  const [amount, setAmount] = useState("50.00");
  const [token, setToken] = useState<TokenSymbol>("USDC");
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
    <div className="h-full w-full bg-gray-50/40 overflow-auto">
      <div className="min-h-full px-6 py-8 md:py-10 flex flex-col gap-6 max-w-[1080px] mx-auto">
        <SceneHeader
          title="Receive a stable payment"
          subtitle="Generate a one-time address. Funds arrive directly. Settlement happens automatically — no card networks, no chargebacks."
        />

        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.1fr)_minmax(280px,360px)] gap-5 items-start">
          <div className="bg-white border border-gray-200 rounded-2xl p-5 md:p-6 flex flex-col gap-5" style={{ boxShadow: SHADOW.card }}>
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

function SceneHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="flex flex-col gap-1">
      <h1 className="text-[22px] md:text-2xl font-semibold tracking-tight text-gray-900">
        {title}
      </h1>
      <p className="text-sm text-gray-500 max-w-2xl leading-relaxed">{subtitle}</p>
    </header>
  );
}

/* ───── Idle: input form ───── */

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
  const tokens: TokenSymbol[] = ["USDC", "USDT", "PYUSD", "USDG", "USDCx", "DAI", "EURC"];
  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        onGenerate();
      }}
    >
      <div>
        <label className="text-[11px] uppercase font-semibold text-gray-400 tracking-wider">
          Amount due
        </label>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-semibold text-gray-900">$</span>
          <input
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="text-3xl md:text-4xl font-semibold tracking-tight text-gray-900 bg-transparent outline-none w-40 tabular-nums"
            aria-label="Amount in USD"
          />
          <span className="text-xs text-gray-400">USD</span>
        </div>
      </div>

      <div>
        <label className="text-[11px] uppercase font-semibold text-gray-400 tracking-wider mb-2 block">
          Accept in
        </label>
        <div className="flex flex-wrap gap-1.5">
          {tokens.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setToken(t)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium border transition-colors ${
                token === t
                  ? "bg-white text-gray-900 border-gray-300"
                  : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-white"
              }`}
              style={token === t ? { boxShadow: SHADOW.subtle } : undefined}
            >
              <TokenIcon symbol={t} size={16} />
              {t}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-[11px] uppercase font-semibold text-gray-400 tracking-wider mb-2 block">
          Network
        </label>
        <div className="flex flex-wrap gap-1.5">
          {networks.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setNetwork(n)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium border transition-colors ${
                network === n
                  ? "bg-white text-gray-900 border-gray-300"
                  : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-white"
              }`}
              style={network === n ? { boxShadow: SHADOW.subtle } : undefined}
            >
              <NetworkIcon network={n} size={16} />
              {networkLabel(n)}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-1">
        <Button type="submit" variant="primary">
          Generate payment address
        </Button>
        <p className="mt-2 text-[11px] text-gray-400">
          Auto-starts in a few seconds for the demo.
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
    <div className="flex flex-col md:flex-row gap-6">
      <div className="flex-shrink-0 mx-auto md:mx-0">
        <div className="relative">
          <FakeQR seed={address} size={176} />
          <div
            className="absolute inset-0 flex items-center justify-center"
            aria-hidden
          >
            <span
              className="w-10 h-10 rounded-lg flex items-center justify-center bg-white border border-gray-200"
              style={{ boxShadow: SHADOW.subtle }}
            >
              <TokenIcon symbol={token} size={22} />
            </span>
          </div>
        </div>
      </div>

      <div className="flex-1 min-w-0 flex flex-col gap-4">
        <div>
          <div className="text-[11px] uppercase font-semibold text-gray-400 tracking-wider">
            Amount due
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-semibold tracking-tight text-gray-900 tabular-nums">
              ${amount.toFixed(2)}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-gray-500">
              <TokenIcon symbol={token} size={14} />
              {token}
              <span className="text-gray-300">·</span>
              <NetworkIcon network={network} size={12} />
              {networkLabel(network)}
            </span>
          </div>
        </div>

        <div>
          <div className="text-[11px] uppercase font-semibold text-gray-400 tracking-wider mb-1.5">
            Receiving address
          </div>
          <button
            onClick={copy}
            className="group w-full flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 hover:bg-white px-3 py-2 transition-colors text-left"
          >
            <span className="font-mono text-[12px] text-gray-700 truncate">{address}</span>
            <span className="flex items-center gap-1 text-[11px] font-medium text-gray-500 group-hover:text-gray-900 flex-shrink-0">
              {copied ? (
                <>
                  <CheckIcon size={12} /> Copied
                </>
              ) : (
                <>
                  <CopyIcon size={12} /> Copy
                </>
              )}
            </span>
          </button>
        </div>

        <StatusBlock stage={stage} progress={progress} network={network} />
      </div>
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
      <div className="rounded-lg border border-gray-200 px-3 py-2.5 flex items-center gap-3 bg-white">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping" style={{ background: BRAND.blue }} />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5" style={{ background: BRAND.blue }} />
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-gray-900">Awaiting payment</p>
          <p className="text-[11px] text-gray-500">Send any amount to the address above on {networkLabel(network)}.</p>
        </div>
        <Pill tone="blue">Live</Pill>
      </div>
    );
  }

  if (stage === "confirming") {
    return (
      <div className="rounded-lg border border-gray-200 px-3 py-2.5 bg-white">
        <div className="flex items-center gap-3 mb-2">
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: BRAND.blue }} />
          <p className="text-xs font-medium text-gray-900 flex-1">
            Confirming on {networkLabel(network)}…
          </p>
          <span className="text-[11px] tabular-nums text-gray-500">{progress}%</span>
        </div>
        <div className="h-1 rounded-full bg-gray-100 overflow-hidden">
          <div
            className="h-full transition-[width] duration-200 ease-out"
            style={{ width: `${progress}%`, background: BRAND.blue }}
          />
        </div>
      </div>
    );
  }

  if (stage === "confirmed" || stage === "settled") {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 px-3 py-2.5 flex items-center gap-3">
        <span className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0">
          <CheckIcon size={13} />
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-gray-900">
            {stage === "settled" ? "Settled to your wallet" : "Payment received"}
          </p>
          <p className="text-[11px] text-gray-500">
            {stage === "settled"
              ? "Funds are spendable now. Receipt available."
              : "Funds confirmed on-chain. Settling now…"}
          </p>
        </div>
        <Pill tone="green">{stage === "settled" ? "Settled" : "Confirmed"}</Pill>
      </div>
    );
  }

  return null;
}

/* ───── Right column: live timeline + receipt ───── */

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
  const events: { id: Stage; label: string; sublabel: string }[] = [
    { id: "awaiting", label: "Address generated", sublabel: "Ready to receive" },
    { id: "confirming", label: "Payment detected", sublabel: `Inbound on ${networkLabel(network)}` },
    { id: "confirmed", label: "Funds confirmed", sublabel: "Final on-chain" },
    { id: "settled", label: "Settled to wallet", sublabel: "Available now" },
  ];

  const order: Stage[] = ["idle", "awaiting", "confirming", "confirmed", "settled"];
  const reachedIdx = order.indexOf(stage);

  return (
    <aside className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-col gap-4" style={{ boxShadow: SHADOW.card }}>
      <div>
        <h3 className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider">
          Payment events
        </h3>
        <ol className="mt-3 relative pl-3 border-l-2 border-gray-100 ml-1.5 space-y-3.5">
          {events.map((e) => {
            const reached = reachedIdx >= order.indexOf(e.id);
            const active = stage === e.id;
            const dot = reached
              ? e.id === "settled"
                ? "#10B981"
                : BRAND.blue
              : "#D1D5DB";
            return (
              <li key={e.id} className="relative">
                <span
                  className="absolute -left-[16px] top-1 w-2 h-2 rounded-full border-2 border-white transition-colors"
                  style={{ background: dot }}
                />
                <p className={`text-xs ${reached ? "font-medium text-gray-900" : "text-gray-400"}`}>
                  {e.label}
                  {active && (
                    <span className="ml-1.5 inline-flex items-center gap-0.5 text-[10px] font-medium" style={{ color: BRAND.blue }}>
                      <span className="w-1 h-1 rounded-full animate-pulse" style={{ background: BRAND.blue }} />
                      Live
                    </span>
                  )}
                </p>
                <p className="text-[10px] text-gray-400 mt-0.5">{e.sublabel}</p>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="border-t border-gray-100 pt-4">
        <h3 className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider mb-3">
          Receipt
        </h3>
        <div className="space-y-2 text-xs">
          <ReceiptRow label="Token" value={
            <span className="inline-flex items-center gap-1.5">
              <TokenIcon symbol={token} size={14} />
              {token}
            </span>
          } />
          <ReceiptRow label="Network" value={
            <span className="inline-flex items-center gap-1.5">
              <NetworkIcon network={network} size={14} />
              {networkLabel(network)}
            </span>
          } />
          <ReceiptRow label="Amount" value={`$${amount.toFixed(2)}`} />
          <ReceiptRow
            label={`Fee (${(FEE_PCT * 100).toFixed(1)}%)`}
            value={`-$${fee.toFixed(2)}`}
            muted
          />
          <div className="border-t border-gray-100 pt-2 flex justify-between items-baseline">
            <span className="text-[11px] uppercase font-semibold text-gray-400 tracking-wider">
              Net received
            </span>
            <span
              className="text-base font-semibold tabular-nums"
              style={{ color: stage === "settled" ? "#059669" : "#9CA3AF" }}
            >
              ${net.toFixed(2)}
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
      <span className="text-gray-500">{label}</span>
      <span
        className={`tabular-nums ${muted ? "text-gray-400" : "text-gray-900 font-medium"}`}
      >
        {value}
      </span>
    </div>
  );
}

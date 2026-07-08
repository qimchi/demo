"use client";

import { useEffect, useRef, useState } from "react";
import { D, SIGNAL } from "@/lib/tokens";
import { TokenIcon } from "@/components/ui/TokenIcon";
import { NetworkIcon } from "@/components/ui/NetworkIcon";
import { CheckIcon, CopyIcon } from "@/components/icons";
import { networkLabel, NETWORKS } from "@/data/networks";
import type { Network } from "@/data/tokens";
import { fakeAddress } from "@/data/tokens";
import { useSpeed } from "@/context/DemoContext";
import { wait } from "@/utils/timing";
import { FakeQR } from "@/demos/components/FakeQR";
import { shortenAddress, type PopxToken } from "./popxTokens";
import { formatCents } from "./products";

type Stage = "waiting" | "confirming" | "settled";

const COUNTDOWN_SECONDS = 600; // 10:00 — purely cosmetic ticking timer

// Blue used only as a semantic "in-progress" status color on the dark suite.
const PROG_BLUE = "#5AA9FF";

export function StablecoinPayment({
  amountCents,
  token,
  network,
  onSettled,
  showAddress = true,
  qrSize = 168,
}: {
  amountCents: number;
  token: PopxToken;
  network: Network;
  onSettled?: () => void;
  showAddress?: boolean;
  qrSize?: number;
}) {
  const [stage, setStage] = useState<Stage>("waiting");
  const [progress, setProgress] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SECONDS);
  const [copied, setCopied] = useState(false);
  const speed = useSpeed();
  const onSettledRef = useRef(onSettled);
  onSettledRef.current = onSettled;

  // fakeAddress is deterministic per-network; recomputing on render is cheap
  // and keeps the QR + copy-text in sync if the parent flips network.
  const address = fakeAddress(network);

  // Tick the cosmetic countdown while we're not settled.
  useEffect(() => {
    if (stage === "settled") return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [stage]);

  // Auto-advance the payment state machine.
  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        await wait(2800, speed, ac.signal);
        setStage("confirming");
        const totalMs = NETWORKS[network].approxConfirmSeconds * 1000;
        const ticks = 24;
        for (let i = 1; i <= ticks; i++) {
          await wait(totalMs / ticks, speed, ac.signal);
          setProgress(Math.round((i / ticks) * 100));
        }
        setStage("settled");
        await wait(600, speed, ac.signal);
        onSettledRef.current?.();
      } catch {
        // aborted on unmount — fine
      }
    })();
    return () => ac.abort();
  }, [speed, network]);

  function copy() {
    navigator.clipboard?.writeText(address).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="text-center">
        <div className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: D.faint }}>
          {stage === "settled" ? "Paid" : "Send exactly"}
        </div>
        <div
          className="mt-0.5 tabular-nums"
          style={{ fontSize: 34, fontWeight: 700, letterSpacing: "-0.03em", color: D.text }}
        >
          {formatCents(amountCents)}
        </div>
        <div className="mt-1 inline-flex items-center gap-1.5 text-[11px]" style={{ color: D.dim }}>
          <TokenIcon symbol={token} size={14} />
          {token}
          <span style={{ color: D.line }}>·</span>
          <NetworkIcon network={network} size={12} />
          {networkLabel(network)}
        </div>
      </div>

      {/* Light QR medallion — high-contrast + scannable against the dark shell. */}
      <div className="relative">
        <FakeQR seed={address} size={qrSize} />
        <div className="absolute inset-0 flex items-center justify-center" aria-hidden>
          <span
            className="w-9 h-9 rounded-lg flex items-center justify-center bg-white"
            style={{ border: "1px solid #E6E6EB" }}
          >
            <TokenIcon symbol={token} size={20} />
          </span>
        </div>
        {stage === "settled" && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/85 rounded-2xl backdrop-blur-sm">
            <div
              className="sy-pop w-12 h-12 rounded-full flex items-center justify-center"
              style={{ background: SIGNAL.base, color: SIGNAL.text, boxShadow: SIGNAL.glow }}
            >
              <CheckIcon size={22} />
            </div>
          </div>
        )}
      </div>

      {showAddress && (
        <div className="w-full max-w-[320px] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: D.faint }}>
              Payment address
            </div>
            <div className="font-mono text-[12px] truncate" style={{ color: D.dim }}>
              {shortenAddress(address, 10, 8)}
            </div>
          </div>
          <button
            onClick={copy}
            className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold transition-colors"
            style={{ background: D.raised, color: D.dim, border: `1px solid ${D.line}`, borderRadius: 999 }}
          >
            {copied ? (
              <>
                <CheckIcon size={12} /> Copied
              </>
            ) : (
              <>
                <CopyIcon size={12} /> Copy
              </>
            )}
          </button>
        </div>
      )}

      <StatusRow stage={stage} progress={progress} secondsLeft={secondsLeft} network={network} />
    </div>
  );
}

function StatusRow({
  stage,
  progress,
  secondsLeft,
  network,
}: {
  stage: Stage;
  progress: number;
  secondsLeft: number;
  network: Network;
}) {
  if (stage === "waiting") {
    return (
      <div
        className="w-full max-w-[320px] rounded-lg px-3 py-2 flex items-center gap-2.5"
        style={{ background: D.bg, border: `1px solid ${D.line}` }}
      >
        <span className="relative flex h-2 w-2 flex-shrink-0">
          <span className="absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping" style={{ background: PROG_BLUE }} />
          <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: PROG_BLUE }} />
        </span>
        <span className="text-[11px] font-medium flex-1" style={{ color: D.text }}>Waiting for payment</span>
        <span className="font-mono text-[10px] tabular-nums" style={{ color: D.faint }}>
          {formatCountdown(secondsLeft)}
        </span>
      </div>
    );
  }
  if (stage === "confirming") {
    return (
      <div
        className="w-full max-w-[320px] rounded-lg px-3 py-2"
        style={{ background: D.bg, border: `1px solid ${D.line}` }}
      >
        <div className="flex items-center gap-2.5 mb-1.5">
          <span className="w-2 h-2 rounded-full" style={{ background: PROG_BLUE }} />
          <span className="text-[11px] font-medium flex-1" style={{ color: D.text }}>
            Confirming on {networkLabel(network)}…
          </span>
          <span className="font-mono text-[10px] tabular-nums" style={{ color: D.dim }}>{progress}%</span>
        </div>
        <div className="h-1 rounded-full overflow-hidden" style={{ background: D.raised }}>
          <div
            className="h-full transition-[width] duration-200 ease-out"
            style={{ width: `${progress}%`, background: PROG_BLUE }}
          />
        </div>
      </div>
    );
  }
  return (
    <div
      className="w-full max-w-[320px] rounded-lg px-3 py-2 flex items-center gap-2.5"
      style={{ background: SIGNAL.soft, border: `1px solid ${SIGNAL.ring}` }}
    >
      <span
        className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ background: SIGNAL.base, color: SIGNAL.text }}
      >
        <CheckIcon size={11} />
      </span>
      <span className="text-[11px] font-medium flex-1" style={{ color: D.text }}>Settled to merchant</span>
      <span
        className="font-mono text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded"
        style={{ color: SIGNAL.base, background: `${SIGNAL.base}14`, border: `1px solid ${SIGNAL.base}33` }}
      >
        Settled
      </span>
    </div>
  );
}

function formatCountdown(s: number): string {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

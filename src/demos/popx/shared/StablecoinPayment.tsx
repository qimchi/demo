"use client";

import { useEffect, useRef, useState } from "react";
import { BRAND, SHADOW } from "@/lib/tokens";
import { TokenIcon } from "@/components/ui/TokenIcon";
import { NetworkIcon } from "@/components/ui/NetworkIcon";
import { Pill } from "@/components/ui/Pill";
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
        <div className="text-[10px] uppercase tracking-wider font-semibold text-gray-400">
          {stage === "settled" ? "Paid" : "Send exactly"}
        </div>
        <div className="mt-0.5 text-[26px] font-semibold tracking-tight text-gray-900 tabular-nums">
          {formatCents(amountCents)}
        </div>
        <div className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-gray-500">
          <TokenIcon symbol={token} size={14} />
          {token}
          <span className="text-gray-300">·</span>
          <NetworkIcon network={network} size={12} />
          {networkLabel(network)}
        </div>
      </div>

      <div className="relative">
        <FakeQR seed={address} size={qrSize} />
        <div className="absolute inset-0 flex items-center justify-center" aria-hidden>
          <span
            className="w-9 h-9 rounded-lg flex items-center justify-center bg-white border border-gray-200"
            style={{ boxShadow: SHADOW.subtle }}
          >
            <TokenIcon symbol={token} size={20} />
          </span>
        </div>
        {stage === "settled" && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/85 rounded-lg backdrop-blur-sm">
            <div
              className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center"
              style={{ boxShadow: SHADOW.popover }}
            >
              <CheckIcon size={22} />
            </div>
          </div>
        )}
      </div>

      {showAddress && (
        <button
          onClick={copy}
          className="group w-full max-w-[320px] flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 hover:bg-white px-3 py-2 transition-colors"
        >
          <span className="font-mono text-[11px] text-gray-700 truncate">
            {shortenAddress(address, 6, 6)}
          </span>
          <span className="flex items-center gap-1 text-[11px] font-medium text-gray-500 group-hover:text-gray-900 flex-shrink-0">
            {copied ? (
              <>
                <CheckIcon size={11} /> Copied
              </>
            ) : (
              <>
                <CopyIcon size={11} /> Copy
              </>
            )}
          </span>
        </button>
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
      <div className="w-full max-w-[320px] rounded-lg border border-gray-200 px-3 py-2 flex items-center gap-2.5 bg-white">
        <span className="relative flex h-2 w-2 flex-shrink-0">
          <span className="absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping" style={{ background: BRAND.blue }} />
          <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: BRAND.blue }} />
        </span>
        <span className="text-[11px] font-medium text-gray-900 flex-1">Waiting for payment</span>
        <span className="text-[10px] tabular-nums text-gray-400 font-mono">
          {formatCountdown(secondsLeft)}
        </span>
      </div>
    );
  }
  if (stage === "confirming") {
    return (
      <div className="w-full max-w-[320px] rounded-lg border border-gray-200 px-3 py-2 bg-white">
        <div className="flex items-center gap-2.5 mb-1.5">
          <span className="w-2 h-2 rounded-full" style={{ background: BRAND.blue }} />
          <span className="text-[11px] font-medium text-gray-900 flex-1">
            Confirming on {networkLabel(network)}…
          </span>
          <span className="text-[10px] tabular-nums text-gray-500">{progress}%</span>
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
  return (
    <div className="w-full max-w-[320px] rounded-lg border border-emerald-200 bg-emerald-50/60 px-3 py-2 flex items-center gap-2.5">
      <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0">
        <CheckIcon size={11} />
      </span>
      <span className="text-[11px] font-medium text-gray-900 flex-1">Settled to merchant</span>
      <Pill tone="green">Settled</Pill>
    </div>
  );
}

function formatCountdown(s: number): string {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

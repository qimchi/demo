"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { SHADOW } from "@/lib/tokens";
import { NetworkIcon } from "@/components/ui/NetworkIcon";
import { TokenIcon } from "@/components/ui/TokenIcon";
import { Pill } from "@/components/ui/Pill";
import { networkLabel } from "@/data/networks";
import { DEPOSIT_RECIPIENT } from "./MovementDepositWidget";

// The widget bundles wallet SDKs that touch browser APIs (window), so it must
// load on the client only — never prerendered. ssr:false isn't allowed in a
// Server Component, which is why this scene is a Client Component.
const MovementDepositWidget = dynamic(() => import("./MovementDepositWidget"), {
  ssr: false,
  loading: () => (
    <div className="h-[520px] grid place-items-center text-sm text-gray-400">
      Loading deposit widget…
    </div>
  ),
});

export default function LiveDepositScene() {
  const [status, setStatus] = useState<string | null>(null);
  const [settledSession, setSettledSession] = useState<string | null>(null);

  return (
    <div className="h-full w-full bg-gray-50/40 overflow-auto">
      <div className="min-h-full px-6 py-8 md:py-10 flex flex-col gap-6 max-w-[1080px] mx-auto">
        <header className="flex flex-col gap-1">
          <h1 className="text-[22px] md:text-2xl font-semibold tracking-tight text-gray-900">
            Deposit USDCx on Movement
          </h1>
          <p className="text-sm text-gray-500 max-w-2xl leading-relaxed">
            A live deposit flow powered by the Stableyard routing widget. Pay
            from any supported EVM, Solana, or Movement wallet — funds settle as
            USDCx on Movement to the recipient below.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.1fr)_minmax(280px,360px)] gap-5 items-start">
          <div
            className="bg-white border border-gray-200 rounded-2xl p-5 md:p-6"
            style={{ boxShadow: SHADOW.card }}
          >
            <MovementDepositWidget
              onStatusChange={setStatus}
              onSettled={setSettledSession}
            />
          </div>

          <aside
            className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-col gap-4"
            style={{ boxShadow: SHADOW.card }}
          >
            <div>
              <h3 className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider mb-3">
                Settlement
              </h3>
              <div className="space-y-2 text-xs">
                <Row
                  label="Token"
                  value={
                    <span className="inline-flex items-center gap-1.5">
                      <TokenIcon symbol="USDCx" size={14} />
                      USDCx
                    </span>
                  }
                />
                <Row
                  label="Network"
                  value={
                    <span className="inline-flex items-center gap-1.5">
                      <NetworkIcon network="MOVE" size={14} />
                      {networkLabel("MOVE")}
                    </span>
                  }
                />
                <Row label="Chain ID" value="10002" />
              </div>
            </div>

            <div className="border-t border-gray-100 pt-4">
              <h3 className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider mb-1.5">
                Recipient
              </h3>
              <p className="font-mono text-[11px] text-gray-600 break-all leading-relaxed">
                {DEPOSIT_RECIPIENT}
              </p>
            </div>

            <div className="border-t border-gray-100 pt-4">
              <h3 className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider mb-2">
                Status
              </h3>
              {settledSession ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-gray-600">
                    Settled · {settledSession.slice(0, 10)}…
                  </span>
                  <Pill tone="green">Settled</Pill>
                </div>
              ) : status ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-gray-600 capitalize">
                    {status.replace(/_/g, " ")}
                  </span>
                  <Pill tone="blue">Live</Pill>
                </div>
              ) : (
                <p className="text-xs text-gray-400">Waiting for a payment…</p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-gray-500">{label}</span>
      <span className="tabular-nums text-gray-900 font-medium">{value}</span>
    </div>
  );
}

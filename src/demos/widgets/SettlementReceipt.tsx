"use client";

import { CheckIcon, CopyIcon, StableyardStar } from "@/components/icons";
import { D, SIGNAL, TILE } from "@/lib/tokens";

// ─────────────────────────────────────────────────────────────────────────
// RIGHT PANEL — the outcome the agent produces: a premium Stableyard payment
// receipt that resolves, in sync with the agent's tool calls, from a bare
// order into a settled USDT payment the agent made on its own. The moment of
// truth is the settled state: green check, the amount, the txn, and an
// explicit "paid autonomously by Atlas — no human approval".
//
// Driven by the same monotonic index `p` (0…7):
//   <3 preparing · 3–4 quoting · 5 authorized · 6 settling · 7 settled
// ─────────────────────────────────────────────────────────────────────────

export function SettlementReceipt({ p }: { p: number }) {
  const settled = p >= 7;
  const settling = p === 6;
  // The quote resolves as the agent advances past it (p → order), so the
  // locked amount becomes known exactly when the settle call fires.
  const amountKnown = p >= 6;

  const heroLabel = settled
    ? "Settled by agent"
    : p === 6
      ? "Settling payment"
      : p === 5
        ? "Locking quote"
        : p === 4
          ? "Provisioning vault"
          : p === 3
            ? "Registering account"
            : "Preparing order";

  return (
    <div className="w-full max-w-[380px]">
      <div
        className="rounded-2xl overflow-hidden"
        style={{ background: D.surface, border: `1px solid ${D.lineHi}`, boxShadow: "0 24px 60px -30px rgba(18,183,106,0.35)" }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-3.5"
          style={{ borderBottom: `1px solid ${D.line}` }}
        >
          <span className="inline-flex items-center gap-2 text-[13.5px] font-semibold" style={{ color: D.text }}>
            <StableyardStar size={16} />
            Stableyard Pay
          </span>
          <span
            className="font-mono text-[10px] uppercase tracking-[0.12em]"
            style={{ color: settled ? SIGNAL.base : D.faint }}
          >
            {settled ? "settled" : settling ? "processing" : "secure"}
          </span>
        </div>

        {/* Hero — status ring + amount */}
        <div className="px-6 pt-6 pb-5 flex flex-col items-center text-center">
          <StatusRing settled={settled} settling={settling} />

          <span
            className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em]"
            style={{ color: settled ? SIGNAL.base : D.faint }}
          >
            {heroLabel}
          </span>

          <div className="mt-2 h-[50px] flex items-center justify-center">
            {amountKnown ? (
              <span
                className="sy-pop tabular-nums font-semibold leading-none tracking-[-0.03em]"
                style={{ fontSize: 46, color: D.text }}
              >
                <span style={{ color: D.faint, fontSize: 28 }}>$</span>2,280
                <span style={{ color: D.faint }}>.00</span>
              </span>
            ) : (
              <span
                className="sy-shimmer rounded-lg"
                style={{ width: 150, height: 34, backgroundColor: D.raised }}
              />
            )}
          </div>

          {amountKnown ? (
            <span
              className="sy-pop mt-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px]"
              style={{ border: `1px solid ${SIGNAL.ring}`, background: SIGNAL.soft, color: SIGNAL.deep }}
            >
              <TetherCoin />
              2,280.00 USDT
            </span>
          ) : (
            <span
              className="mt-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px]"
              style={{ border: `1px solid ${D.line}`, background: D.bg, color: D.faint }}
            >
              <TetherCoin />
              settling in USDT
            </span>
          )}
        </div>

        {/* Detail rows */}
        <div className="px-6" style={{ borderTop: `1px solid ${D.line}` }}>
          <DetailRow k="Vendor" v="FilamentWorks" />
          <DetailRow k="Order" v="#PO-4821" mono />
          <DetailRow k="Rail" v="USDT · Stableyard" mono />
          {settled && (
            <>
              <DetailRow
                k="Txn"
                mono
                reveal
                v={
                  <span className="inline-flex items-center gap-1.5">
                    0x8f2a…41d7
                    <CopyIcon size={12} />
                  </span>
                }
              />
              <DetailRow
                k="Paid by"
                reveal
                v={
                  <span className="inline-flex items-center gap-1.5">
                    <MiniAgent />
                    Atlas · agent
                  </span>
                }
              />
              <DetailRow k="Settled" v="Jul 8, 2026 · 14:32 UTC" mono reveal last />
            </>
          )}
        </div>

        {/* Autonomy banner */}
        {settled && (
          <div
            className="sy-rise mx-6 mt-4 mb-5 rounded-xl px-3.5 py-2.5 flex items-center gap-2.5"
            style={{ background: SIGNAL.soft, border: `1px solid ${SIGNAL.ring}` }}
          >
            <span
              className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: SIGNAL.base }}
            >
              <CheckIcon size={14} className="text-white" />
            </span>
            <div className="leading-tight">
              <p className="text-[12px] font-semibold" style={{ color: D.text }}>
                Paid autonomously by Atlas
              </p>
              <p className="font-mono text-[10px]" style={{ color: D.dim }}>
                no human approval required
              </p>
            </div>
          </div>
        )}

        {/* Footer */}
        <div
          className="flex items-center justify-center gap-1.5 py-3"
          style={{ borderTop: `1px solid ${D.line}` }}
        >
          <span className="font-mono text-[10px]" style={{ color: D.faint }}>
            Powered by
          </span>
          <StableyardStar size={12} color="#2A2C33" />
          <span className="font-mono text-[10px] font-semibold" style={{ color: D.dim }}>
            stableyard
          </span>
        </div>
      </div>
    </div>
  );
}

function DetailRow({
  k,
  v,
  mono,
  reveal,
  last,
}: {
  k: string;
  v: React.ReactNode;
  mono?: boolean;
  reveal?: boolean;
  last?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between py-2.5 ${reveal ? "sy-rise" : ""}`}
      style={{ borderBottom: last ? "none" : `1px solid ${D.line}` }}
    >
      <span
        className="font-mono text-[11px] uppercase tracking-[0.1em]"
        style={{ color: D.faint }}
      >
        {k}
      </span>
      <span
        className={`text-[13px] ${mono ? "font-mono" : "font-medium"}`}
        style={{ color: D.text }}
      >
        {v}
      </span>
    </div>
  );
}

function StatusRing({ settled, settling }: { settled: boolean; settling: boolean }) {
  if (settled) {
    return (
      <span
        className="sy-pop relative flex items-center justify-center rounded-full"
        style={{
          width: 56,
          height: 56,
          background: SIGNAL.base,
          boxShadow: `0 0 0 6px ${SIGNAL.soft}, 0 14px 30px -12px ${SIGNAL.ring}`,
        }}
      >
        <CheckIcon size={26} className="text-white" />
      </span>
    );
  }
  if (settling) {
    return (
      <span
        className="relative flex items-center justify-center rounded-full"
        style={{ width: 56, height: 56, border: `2px solid ${D.line}` }}
      >
        <svg className="animate-spin" width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle cx="12" cy="12" r="9" stroke={D.line} strokeWidth="2" />
          <path d="M12 3a9 9 0 019 9" stroke={SIGNAL.base} strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>
    );
  }
  return (
    <span
      className="relative flex items-center justify-center rounded-full"
      style={{ width: 56, height: 56, border: `2px dashed ${D.lineActive}` }}
    >
      <span
        className="rounded-full sy-breathe"
        style={{ width: 10, height: 10, background: D.lineActive }}
      />
    </span>
  );
}

function TetherCoin() {
  return (
    <span
      className="inline-flex items-center justify-center rounded-full flex-shrink-0"
      style={{ width: 14, height: 14, background: SIGNAL.base }}
    >
      <span className="text-white" style={{ fontSize: 9, fontWeight: 700, lineHeight: 1 }}>
        ₮
      </span>
    </span>
  );
}

function MiniAgent() {
  return (
    <span
      className="inline-flex items-center justify-center rounded-[5px] flex-shrink-0"
      style={{ width: 16, height: 16, background: TILE.slate }}
    >
      <span className="text-white font-mono" style={{ fontSize: 8, fontWeight: 700 }}>
        A
      </span>
    </span>
  );
}

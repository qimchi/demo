"use client";

import { useState } from "react";
import { FakeQR } from "@/demos/components/FakeQR";
import { StableyardStar, CheckIcon, CopyIcon } from "@/components/icons";
import { D, SIGNAL } from "@/lib/tokens";

// Lightweight, NON-CONNECTING stand-in for @stableyard/widget. Pure UI — no
// Privy, no WalletConnect, no network, no wallet prompts. Dark-themed to match
// the suite. Mirrors the real widget's layout so demos still read as "the
// Stableyard widget", but stays featherweight and reliable on a sales call.

type View = "methods" | "wallet" | "deposit";

export function StableyardWidgetMock({
  amountUsd = "34.53",
  recipient = "0xdFD4ab80E163D6864E26F37540563cBf2E52A582",
  currency = "USD",
}: {
  amountUsd?: string;
  recipient?: string;
  currency?: string;
}) {
  const [view, setView] = useState<View>("methods");
  const short = `${recipient.slice(0, 6)}…${recipient.slice(-4)}`;

  return (
    <div
      className="w-full max-w-[380px] mx-auto rounded-2xl overflow-hidden"
      style={{ background: D.surface2, border: `1px solid ${D.lineHi}`, boxShadow: "0 30px 60px -30px rgba(0,0,0,0.7)" }}
    >
      {/* header */}
      <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: `1px solid ${D.line}` }}>
        <span className="text-[14px] font-semibold" style={{ color: D.text }}>Payment</span>
        <span className="font-mono text-[10px]" style={{ color: D.faint }}>secure</span>
      </div>

      <div className="px-5 py-6">
        {/* amount */}
        <div className="text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em]" style={{ color: D.faint }}>Amount due</p>
          <p className="mt-1.5 tabular-nums font-semibold leading-none tracking-[-0.03em]" style={{ fontSize: 46, color: D.text }}>
            <span style={{ color: D.faint, fontSize: 30 }}>$</span>{amountUsd}
          </p>
          <p className="mt-1.5 font-mono text-[11px]" style={{ color: D.dim }}>{currency}</p>
        </div>

        {/* pay to */}
        <div className="mt-5 flex items-center justify-between rounded-xl px-3.5 py-2.5" style={{ background: D.bg, border: `1px solid ${D.line}` }}>
          <span className="text-[12px]" style={{ color: D.faint }}>Pay to</span>
          <span className="inline-flex items-center gap-2 font-mono text-[12px]" style={{ color: D.dim }}>
            {short}
            <CopyIcon size={13} />
          </span>
        </div>

        {/* body */}
        <div className="mt-5">
          {view === "methods" && (
            <div className="sy-enter">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] mb-2.5" style={{ color: D.faint }}>Choose how to pay</p>
              <div className="flex flex-col gap-2">
                <MethodRow
                  onClick={() => setView("wallet")}
                  title="Pay from wallet"
                  sub="Connect a wallet and approve"
                  badge="FAST"
                  glyph={<WalletGlyph />}
                />
                <MethodRow
                  onClick={() => setView("deposit")}
                  title="Deposit address or QR"
                  sub="Send from any wallet or exchange"
                  glyph={<QrGlyph />}
                />
              </div>
            </div>
          )}

          {view === "deposit" && (
            <div className="sy-enter flex flex-col items-center gap-3">
              <BackLink onClick={() => setView("methods")} />
              <FakeQR seed={recipient} size={150} fgColor="#0A0B0E" bgColor={D.bg} quiet={false} />
              <div className="w-full flex items-center justify-between rounded-lg px-3 py-2" style={{ background: D.bg, border: `1px solid ${D.line}` }}>
                <span className="font-mono text-[11px]" style={{ color: D.dim }}>{short}</span>
                <CopyIcon size={13} />
              </div>
              <p className="text-[11px] text-center" style={{ color: D.faint }}>Scan or copy · send USDT</p>
            </div>
          )}

          {view === "wallet" && (
            <div className="sy-enter flex flex-col items-center gap-3 py-3">
              <BackLink onClick={() => setView("methods")} />
              <span className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: SIGNAL.soft, border: `1px solid ${SIGNAL.ring}` }}>
                <WalletGlyph color={SIGNAL.base} />
              </span>
              <p className="text-[13px] font-medium" style={{ color: D.text }}>Choose a wallet to connect</p>
              <div className="w-full grid grid-cols-3 gap-2">
                {["MetaMask", "Phantom", "Coinbase"].map((w) => (
                  <span key={w} className="text-center rounded-lg py-2 text-[10px] font-mono" style={{ background: D.bg, border: `1px solid ${D.line}`, color: D.dim }}>{w}</span>
                ))}
              </div>
              <p className="text-[10px] font-mono" style={{ color: D.ghost }}>demo · no wallet is connected</p>
            </div>
          )}
        </div>

        {/* trust pill */}
        <div className="mt-5 flex justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px]" style={{ background: D.bg, border: `1px solid ${D.line}`, color: D.faint }}>
            <CheckIcon size={12} /> Encrypted · non-custodial
          </span>
        </div>
      </div>

      {/* footer */}
      <div className="flex items-center justify-center gap-1.5 py-3" style={{ borderTop: `1px solid ${D.line}` }}>
        <span className="font-mono text-[10px]" style={{ color: D.faint }}>Powered by</span>
        <StableyardStar size={13} color="#2A2C33" />
        <span className="font-mono text-[10px] font-semibold" style={{ color: D.dim }}>stableyard</span>
      </div>
    </div>
  );
}

function MethodRow({ onClick, title, sub, badge, glyph }: { onClick: () => void; title: string; sub: string; badge?: string; glyph: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="group flex items-center gap-3 rounded-xl px-3.5 py-3 text-left transition-colors sy-focus-ring"
      style={{ background: D.bg, border: `1px solid ${D.line}` }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = D.lineActive)}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = D.line)}
    >
      <span className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: D.raised, border: `1px solid ${D.lineHi}` }}>
        {glyph}
      </span>
      <span className="flex-1 min-w-0">
        <span className="flex items-center gap-2">
          <span className="text-[13.5px] font-semibold" style={{ color: D.text }}>{title}</span>
          {badge && (
            <span className="font-mono text-[9px] px-1.5 py-0.5 rounded" style={{ color: SIGNAL.base, background: SIGNAL.soft }}>{badge}</span>
          )}
        </span>
        <span className="block text-[11.5px]" style={{ color: D.faint }}>{sub}</span>
      </span>
      <span style={{ color: D.faint }}>›</span>
    </button>
  );
}

function BackLink({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="self-start font-mono text-[11px] transition-colors" style={{ color: D.faint }}>
      ‹ back
    </button>
  );
}

function WalletGlyph({ color = "#9EA3AC" }: { color?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="6" width="18" height="13" rx="2.5" stroke={color} strokeWidth="1.6" />
      <path d="M3 10h18" stroke={color} strokeWidth="1.6" />
      <circle cx="17" cy="14.5" r="1.2" fill={color} />
    </svg>
  );
}

function QrGlyph({ color = "#9EA3AC" }: { color?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.2" stroke={color} strokeWidth="1.6" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.2" stroke={color} strokeWidth="1.6" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.2" stroke={color} strokeWidth="1.6" />
      <path d="M14 14.5h3M20.5 14v6.5M14 20.5h6.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

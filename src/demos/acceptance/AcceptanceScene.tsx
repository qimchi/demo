"use client";

import { useState } from "react";
import { StableyardWidgetMock } from "@/components/StableyardWidgetMock";
import { StableyardStar, CheckIcon } from "@/components/icons";
import { D, SIGNAL, TILE } from "@/lib/tokens";

// "Stablecoin Acceptance" — how a merchant drops stablecoin acceptance into an
// existing checkout. A dark, engineered merchant order summary on the left; on
// the right, the checkout's payment step with a Card option and a Stablecoin
// option that mounts the Stableyard widget. Low-interaction: the widget itself
// is the only live element.

const RECIPIENT = "0xdFD4ab80E163D6864E26F37540563cBf2E52A582";
const TOTAL = "34.53";

const ITEMS = [
  { name: "Aeropress Go — Travel Kit", qty: 1, price: "31.95" },
  { name: "Filter Papers (350ct)", qty: 1, price: "8.00" },
];

type Method = "card" | "stablecoin";

export default function AcceptanceScene() {
  const [method, setMethod] = useState<Method>("stablecoin");

  return (
    <div
      className="h-full w-full overflow-y-auto sy-grid-bg"
      style={{
        background:
          "radial-gradient(80% 50% at 50% -6%, rgba(62,227,139,0.08) 0%, rgba(62,227,139,0) 55%), #FAFAF7",
      }}
    >
      <div className="mx-auto max-w-[900px] px-5 md:px-8 py-8 md:py-12">
        <header className="mb-7 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className="w-8 h-8 rounded-[10px] flex items-center justify-center text-white font-bold text-[15px] flex-shrink-0"
              style={{
                background: TILE.lime,
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.25), 0 6px 16px -6px rgba(0,0,0,0.6)",
              }}
            >
              M
            </span>
            <div className="leading-tight">
              <p
                className="text-[15px] font-semibold tracking-[-0.01em]"
                style={{ color: D.text }}
              >
                Meridian Supply
              </p>
              <p
                className="font-mono text-[10px] uppercase tracking-[0.14em]"
                style={{ color: D.faint }}
              >
                Secure checkout
              </p>
            </div>
          </div>
          <span
            className="inline-flex items-center gap-1.5 font-mono text-[11px]"
            style={{ color: D.faint }}
          >
            <LockGlyph /> SSL encrypted
          </span>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start">
          {/* Order summary */}
          <div
            className="rounded-2xl p-6"
            style={{ background: D.surface, border: `1px solid ${D.line}` }}
          >
            <div className="flex items-center justify-between">
              <span
                className="font-mono text-[11px] uppercase tracking-[0.18em]"
                style={{ color: D.faint }}
              >
                Order summary
              </span>
              <span className="font-mono text-[11px]" style={{ color: D.ghost }}>
                {String(ITEMS.length).padStart(2, "0")} items
              </span>
            </div>

            <ul className="mt-4 flex flex-col">
              {ITEMS.map((it, i) => (
                <li
                  key={it.name}
                  className="flex items-center justify-between py-3"
                  style={{
                    borderTop: i > 0 ? `1px solid ${D.line}` : undefined,
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="w-10 h-10 rounded-lg flex items-center justify-center font-mono text-[11px] flex-shrink-0"
                      style={{
                        background: D.raised,
                        border: `1px solid ${D.lineHi}`,
                        color: D.dim,
                      }}
                    >
                      {it.qty}×
                    </span>
                    <span
                      className="text-[14px] font-medium"
                      style={{ color: D.text }}
                    >
                      {it.name}
                    </span>
                  </div>
                  <span
                    className="text-[14px] tabular-nums font-semibold"
                    style={{ color: D.text }}
                  >
                    ${it.price}
                  </span>
                </li>
              ))}
            </ul>

            <div
              className="mt-3 pt-3 flex flex-col gap-1.5"
              style={{ borderTop: `1px solid ${D.line}` }}
            >
              <Row label="Subtotal" value="$39.95" />
              <Row label="Merchant discount" value="−$5.42" muted />
              <div className="flex items-center justify-between pt-2">
                <span
                  className="text-[15px] font-semibold"
                  style={{ color: D.text }}
                >
                  Total
                </span>
                <span
                  className="text-[22px] font-semibold tabular-nums tracking-[-0.02em]"
                  style={{ color: D.text }}
                >
                  ${TOTAL}
                </span>
              </div>
            </div>

            <div
              className="mt-5 flex items-center gap-2.5 rounded-xl px-3.5 py-3"
              style={{
                background: SIGNAL.soft,
                border: `1px solid ${SIGNAL.ring}`,
              }}
            >
              <span
                className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: SIGNAL.base, color: SIGNAL.text }}
              >
                <CheckIcon size={13} />
              </span>
              <p className="text-[12px] leading-snug" style={{ color: D.dim }}>
                <span style={{ color: SIGNAL.base, fontWeight: 500 }}>
                  Settles as USDT
                </span>{" "}
                — no chargebacks, next-day payout to the merchant bank.
              </p>
            </div>
          </div>

          {/* Payment step */}
          <div
            className="rounded-2xl p-5"
            style={{ background: D.surface, border: `1px solid ${D.line}` }}
          >
            <SectionRule>Payment method</SectionRule>

            <div className="grid grid-cols-2 gap-2.5">
              <MethodCard
                active={method === "card"}
                onClick={() => setMethod("card")}
                title="Card"
                sub="Visa · MC · Amex"
                tile={<CardGlyph />}
                tileBg={TILE.slate}
              />
              <MethodCard
                active={method === "stablecoin"}
                onClick={() => setMethod("stablecoin")}
                title="Stablecoin"
                sub="via Stableyard"
                tile={<StableyardStar size={20} color="#fff" />}
                tileBg={TILE.emerald}
              />
            </div>

            <div className="mt-4">
              {method === "stablecoin" ? (
                <div className="sy-enter">
                  <StableyardWidgetMock amountUsd={TOTAL} recipient={RECIPIENT} />
                </div>
              ) : (
                <CardPlaceholder />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[13px]" style={{ color: D.faint }}>
        {label}
      </span>
      <span
        className="text-[13px] tabular-nums font-medium"
        style={{ color: muted ? SIGNAL.base : D.dim }}
      >
        {value}
      </span>
    </div>
  );
}

// Section eyebrow with a trailing hairline rule — the "Payment method ————" pattern.
function SectionRule({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-3">
      <span
        className="font-mono text-[11px] uppercase tracking-[0.18em] whitespace-nowrap"
        style={{ color: D.faint }}
      >
        {children}
      </span>
      <span className="flex-1 sy-rule" />
    </div>
  );
}

// A dark selectable grid-cell (the "switch tab"): vibrant app-icon tile,
// label + mono sub, and a SIGNAL ring + glow + lift when selected.
function MethodCard({
  active,
  onClick,
  title,
  sub,
  tile,
  tileBg,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  sub: string;
  tile: React.ReactNode;
  tileBg: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className="group relative flex flex-col gap-2.5 rounded-2xl px-4 py-3.5 text-left transition-all duration-150 sy-focus-ring"
      style={{
        border: `1px solid ${active ? SIGNAL.ring : D.line}`,
        background: active ? D.surface2 : D.bg,
        boxShadow: active ? SIGNAL.glow : "none",
        transform: active ? "translateY(-1px)" : "none",
      }}
    >
      <span className="flex items-center justify-between">
        <span
          className="w-9 h-9 rounded-[11px] flex items-center justify-center text-white flex-shrink-0"
          style={{
            background: tileBg,
            boxShadow:
              "inset 0 1px 0 rgba(255,255,255,0.25), 0 6px 16px -6px rgba(0,0,0,0.6)",
          }}
        >
          {tile}
        </span>
        <span
          className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 transition-all"
          style={{
            border: `1.5px solid ${active ? SIGNAL.base : D.lineHi}`,
            background: active ? SIGNAL.base : "transparent",
          }}
        >
          {active && (
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: SIGNAL.text }}
            />
          )}
        </span>
      </span>
      <span className="min-w-0">
        <span
          className="block text-[14px] font-semibold tracking-[-0.01em]"
          style={{ color: D.text }}
        >
          {title}
        </span>
        <span
          className="block font-mono text-[11px]"
          style={{ color: D.faint }}
        >
          {sub}
        </span>
      </span>
    </button>
  );
}

function CardPlaceholder() {
  return (
    <div
      className="rounded-xl px-4 py-8 text-center"
      style={{
        background: D.bg,
        border: `1px dashed ${D.lineHi}`,
      }}
    >
      <p className="text-[13px] font-medium" style={{ color: D.dim }}>
        Standard card fields would render here.
      </p>
      <p className="mt-1 text-[11.5px]" style={{ color: D.faint }}>
        Switch to{" "}
        <span className="font-semibold" style={{ color: SIGNAL.base }}>
          Stablecoin
        </span>{" "}
        to accept USDT via Stableyard.
      </p>
    </div>
  );
}

function LockGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2" stroke={D.faint} strokeWidth="1.6" />
      <path d="M8 10.5V8a4 4 0 018 0v2.5" stroke={D.faint} strokeWidth="1.6" />
    </svg>
  );
}

function CardGlyph() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="2.5" y="5.5" width="19" height="13" rx="2.5" stroke="#fff" strokeWidth="1.6" />
      <path d="M2.5 9.5h19" stroke="#fff" strokeWidth="1.6" />
      <path d="M6 14.5h4" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

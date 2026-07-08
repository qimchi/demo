"use client";

import { useEffect, useState } from "react";
import { BrandedCard } from "@/components/ui/BrandedCard";
import { StableyardStar, CheckIcon } from "@/components/icons";
import { D, SIGNAL } from "@/lib/tokens";
import { useSpeed } from "@/context/DemoContext";
import { wait } from "@/utils/timing";

// Tap → settled: a phone holding the card taps a reader (with an iOS-style
// payment notification on settle), beside an engineered live settlement ledger.

type Tone = "blue" | "green" | "amber";
const TONE: Record<Tone, string> = { blue: "#5AA9FF", green: SIGNAL.base, amber: "#FBBF24" };

const CHARGED = "24.99";
const SETTLED = "24.71";

const EVENTS: {
  key: string; label: string; detail: string; chip: string; tone: Tone; amt?: string;
}[] = [
  { key: "tap.detected", label: "Card tapped", detail: "•••• 4972 · Stableyard reader", chip: "DETECTED", tone: "blue" },
  { key: "merchant.authorized", label: "Merchant approved", detail: "Sale authorized instantly", chip: "APPROVED", tone: "green", amt: `+$${CHARGED}` },
  { key: "acquirer.routing", label: "Acquirer payout", detail: "USDT auto-converted to USD", chip: "ROUTING", tone: "amber" },
  { key: "bank.settled", label: "Bank received funds", detail: "Local currency · next business day", chip: "SETTLED", tone: "green", amt: `+$${SETTLED}` },
];

export default function TapToSettleScene() {
  const [n, setN] = useState(0);
  const speed = useSpeed();
  const settled = n >= EVENTS.length;
  const tapped = n >= 1;

  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        await wait(1000, speed, ac.signal);
        for (let i = 0; i < EVENTS.length; i++) {
          setN(i + 1);
          await wait(1300, speed, ac.signal);
        }
      } catch {
        /* aborted */
      }
    })();
    return () => ac.abort();
  }, [speed]);

  return (
    <div
      className="h-full w-full overflow-y-auto sy-grid-bg"
      style={{
        background:
          "radial-gradient(70% 45% at 78% -8%, rgba(62,227,139,0.09) 0%, rgba(62,227,139,0) 55%), var(--sy-canvas, #FAFAF7)",
      }}
    >
      <div className="mx-auto max-w-[1080px] px-6 md:px-8 py-10 md:py-14">
        <header className="mb-9">
          <div className="flex items-center gap-2.5">
            <StableyardStar size={20} />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: D.faint }}>
              stableyard pay · tap to settle
            </span>
          </div>
          <h1 className="mt-4 text-[38px] md:text-[52px] font-semibold leading-[0.98] tracking-[-0.035em]" style={{ color: D.text }}>
            From tap to settled. <span style={{ color: D.faint }}>In a day.</span>
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed max-w-[54ch]" style={{ color: D.dim }}>
            A contactless tap becomes a stablecoin transfer and a next-day bank
            payout — watch one live transaction clear end to end.
          </p>
        </header>

        <div
          className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] overflow-hidden rounded-2xl"
          style={{ border: `1px solid ${D.line}`, background: D.surface }}
        >
          {/* LEFT — phone + card */}
          <PhonePanel settled={settled} tapped={tapped} />

          {/* RIGHT — settlement ledger */}
          <div className="p-6 md:p-8" style={{ background: D.bg }}>
            <div className="flex items-center justify-between mb-6">
              <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em]" style={{ color: D.faint }}>
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full rounded-full animate-ping" style={{ background: SIGNAL.base, opacity: 0.7 }} />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5" style={{ background: SIGNAL.base }} />
                </span>
                live settlement
              </span>
              <span className="font-mono text-[11px]" style={{ color: D.ghost }}>txn·8F2A41</span>
            </div>

            <div className="mb-7">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em]" style={{ color: D.faint }}>
                {settled ? "Deposited to bank" : "Amount charged"}
              </span>
              <div className="mt-1 flex items-end gap-3">
                <span className="tabular-nums font-semibold leading-none tracking-[-0.03em] transition-colors duration-500" style={{ fontSize: 54, color: settled ? SIGNAL.base : D.text }}>
                  ${settled ? SETTLED : CHARGED}
                </span>
                {settled && (
                  <span className="sy-pop mb-1.5 font-mono text-[11px] px-2 py-1 rounded" style={{ color: SIGNAL.base, background: SIGNAL.soft, border: `1px solid ${SIGNAL.ring}` }}>
                    net of fees
                  </span>
                )}
              </div>
            </div>

            <div className="relative">
              {EVENTS.map((e, i) => (
                <LedgerRow key={e.key} event={e} active={i < n} isLast={i === EVENTS.length - 1} spineFill={i < n - 1} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Left: phone taps a merchant terminal; card + settle notification ── */
function PhonePanel({ settled, tapped }: { settled: boolean; tapped: boolean }) {
  return (
    <div className="relative p-6 md:p-8 flex flex-col overflow-hidden" style={{ background: D.surface, borderRight: `1px solid ${D.line}` }}>
      <span className="font-mono text-[11px] uppercase tracking-[0.16em]" style={{ color: D.faint }}>cardholder → terminal</span>

      <div className="flex-1 relative flex items-center justify-center py-6">
        {/* Merchant terminal, BEHIND the phone */}
        <div className="absolute" style={{ right: 6, top: 30, transform: "rotate(6deg)", zIndex: 0 }}>
          <Terminal settled={settled} />
        </div>

        {/* contactless waves between phone and terminal */}
        {tapped && !settled && (
          <span className="absolute z-[5] sy-breathe" style={{ right: 92, top: 150 }} aria-hidden>
            <svg width="34" height="40" viewBox="0 0 24 30" fill="none">
              <path d="M6 6a16 16 0 010 18M11 3a22 22 0 010 24M1 9a10 10 0 010 12" stroke="#12B76A" strokeWidth="1.6" strokeLinecap="round" opacity="0.9" />
            </svg>
          </span>
        )}

        {/* Phone, IN FRONT */}
        <div
          className={`relative rounded-[34px] p-[6px] ${tapped ? "" : "sy-tap-nudge"}`}
          style={{ width: 208, height: 430, marginLeft: -34, marginTop: -8, zIndex: 10, background: "#0B0C10", boxShadow: "0 44px 80px -34px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(255,255,255,0.06)" }}
        >
          <div className="relative w-full h-full rounded-[28px] overflow-hidden" style={{ background: "#F4F5F7" }}>
            <div className="flex items-center justify-between px-5 pt-3 text-[10px] font-semibold text-[#111]">
              <span>9:41</span>
              <span className="flex items-center gap-1"><Signal /></span>
            </div>
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-[66px] h-[17px] rounded-full bg-[#0B0C10]" />

            <div className="px-4 pt-8 flex flex-col items-center gap-3.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8A8F98]">Wallet</span>
              <BrandedCard width={158} />
              <span className="text-[12px] font-medium text-[#6A6F78]">
                {settled ? "Payment complete" : tapped ? "Reading…" : "Hold near reader"}
              </span>
            </div>

            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[86px] h-[4px] rounded-full bg-[#C9CBD1]" />

            {/* iOS-style settle notification */}
            {settled && (
              <div
                className="sy-rise absolute top-8 left-2.5 right-2.5 rounded-[18px] px-2.5 py-2.5 flex items-center gap-2.5"
                style={{ background: "rgba(250,250,250,0.9)", backdropFilter: "blur(10px)", border: "1px solid rgba(0,0,0,0.05)", boxShadow: "0 16px 34px -12px rgba(0,0,0,0.32)" }}
              >
                <span className="w-9 h-9 rounded-[10px] flex items-center justify-center flex-shrink-0" style={{ background: "#0B0C10" }}>
                  <StableyardStar size={20} color="transparent" />
                </span>
                <div className="flex-1 min-w-0 leading-tight">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-bold text-[#0B0C10]">Stableyard Pay</span>
                    <span className="text-[9px] text-[#8A8F98]">now</span>
                  </div>
                  <p className="text-[11px] text-[#3A3E46] truncate mt-0.5">
                    Payment approved · ${CHARGED} at PopX Seoul
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4" style={{ borderTop: `1px solid ${D.line}` }}>
        <span className="font-mono text-[11px]" style={{ color: D.faint }}>PopX · Seoul · Lane 02</span>
        <span className="tabular-nums font-semibold" style={{ fontSize: 17, color: D.text }}>${CHARGED}</span>
      </div>
    </div>
  );
}

/* Merchant card-reader terminal that sits behind the phone. */
function Terminal({ settled }: { settled: boolean }) {
  return (
    <div
      className="rounded-[22px] p-2.5"
      style={{ width: 168, background: "linear-gradient(180deg,#ECECE8 0%,#DEDED8 100%)", boxShadow: "0 26px 44px -24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.8)" }}
    >
      <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full" style={{ background: "#B7B5A9" }} />
      {/* screen */}
      <div className="mt-1.5 rounded-2xl bg-white px-4 py-5 flex flex-col items-center justify-center min-h-[118px]" style={{ border: "1px solid #E7E5DE" }}>
        {settled ? (
          <span className="sy-pop flex flex-col items-center gap-1.5">
            <span className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: "#12B76A" }}>
              <CheckIcon size={20} className="text-white" />
            </span>
            <span className="tabular-nums font-semibold text-[19px] tracking-[-0.02em] text-[#0B0F19]">${CHARGED}</span>
            <span className="text-[10px] font-semibold" style={{ color: "#12B76A" }}>Approved</span>
          </span>
        ) : (
          <span className="flex flex-col items-center gap-1">
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#9A9C93]">Amount due</span>
            <span className="tabular-nums font-semibold text-[22px] tracking-[-0.02em] text-[#0B0F19]">${CHARGED}</span>
            <span className="text-[9.5px] text-[#9A9C93]">Tap card or phone</span>
          </span>
        )}
      </div>
      {/* keypad hint */}
      <div className="grid grid-cols-3 gap-1 mt-2 px-1 pb-0.5">
        {["1","2","3","4","5","6","7","8","9","","0",""].map((k, i) => (
          <div key={i} className="rounded text-center text-[9px] font-medium py-1" style={{ color: "#8A8C82", background: k ? "rgba(255,255,255,0.6)" : "transparent" }}>{k}</div>
        ))}
      </div>
    </div>
  );
}

function Signal() {
  return (
    <svg width="42" height="10" viewBox="0 0 46 11" fill="none" aria-hidden>
      <rect x="0" y="6" width="3" height="5" rx="1" fill="#111" />
      <rect x="5" y="4" width="3" height="7" rx="1" fill="#111" />
      <rect x="10" y="2" width="3" height="9" rx="1" fill="#111" />
      <rect x="15" y="0" width="3" height="11" rx="1" fill="#111" opacity="0.35" />
      <rect x="34" y="1.5" width="10" height="8" rx="2" stroke="#111" strokeWidth="1.2" />
      <rect x="35.5" y="3" width="6" height="5" rx="1" fill="#111" />
    </svg>
  );
}

/* ── Ledger row ── */
function LedgerRow({ event, active, isLast, spineFill }: { event: (typeof EVENTS)[number]; active: boolean; isLast: boolean; spineFill: boolean; }) {
  const c = TONE[event.tone];
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <span
          className="mt-1.5 rounded-full transition-all duration-300 flex-shrink-0"
          style={{ width: 10, height: 10, background: active ? c : "transparent", border: active ? "none" : `2px solid ${D.lineActive}`, boxShadow: active ? `0 0 0 4px ${c}22` : "none" }}
        />
        {!isLast && (
          <span className="relative w-px flex-1 my-1" style={{ background: D.lineHi }}>
            <span className={`absolute inset-0 ${spineFill ? "sy-draw-y" : ""}`} style={{ background: spineFill ? c : "transparent", transformOrigin: "top" }} />
          </span>
        )}
      </div>
      <div className={`flex-1 pb-5 transition-opacity duration-300 ${active ? "opacity-100" : "opacity-35"}`}>
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[11px]" style={{ color: active ? c : D.faint }}>{event.key}</span>
          {active && (
            <span className="sy-pop font-mono text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded" style={{ color: c, background: `${c}14`, border: `1px solid ${c}33` }}>{event.chip}</span>
          )}
        </div>
        <div className="mt-1 flex items-center justify-between gap-3">
          <div>
            <p className="text-[15px] font-medium" style={{ color: D.text }}>{event.label}</p>
            <p className="text-[12px]" style={{ color: D.faint }}>{event.detail}</p>
          </div>
          {active && event.amt && (
            <span className="tabular-nums font-semibold text-[15px]" style={{ color: event.tone === "green" ? SIGNAL.base : D.dim }}>{event.amt}</span>
          )}
        </div>
      </div>
    </div>
  );
}

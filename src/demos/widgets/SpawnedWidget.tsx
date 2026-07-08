"use client";

import { CheckIcon } from "@/components/icons";
import { StableyardMark } from "@/components/icons";
import { SHADOW } from "@/lib/tokens";
import type { StepName } from "./CodePanel";

// Shop icon — matches the rounded-storefront silhouette in the Figma asset.
function ShopGlyph({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 9.5L5.5 5h13L20 9.5"
        stroke="#0A0A0A"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 9.5h14V19a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V9.5Z"
        stroke="#0A0A0A"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 9.5v2.5a2.5 2.5 0 0 0 5 0V9.5"
        stroke="#0A0A0A"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

// USDCx coin glyph — black tile with the Dope mark used on the same chip in
// the rest of the demo.
function USDCxBadge() {
  return (
    <span className="w-8 h-8 rounded-full bg-black flex items-center justify-center flex-shrink-0">
      <img src="/DopeIcon.svg" alt="" className="w-4 h-4 invert opacity-90" />
    </span>
  );
}

const AMOUNT = 34.53;
const MERCHANT = "Acme Corp.";
const RECIPIENT = "acme@stableyard";

// The widget that materializes on the right side of the demo. It mirrors
// the Figma exactly when `step === "ready"`. Earlier steps render a
// progressive-disclosure scaffold so it visibly assembles as the SDK calls
// fire.
export function SpawnedWidget({
  step,
  onPay,
}: {
  step: StepName;
  onPay: () => void;
}) {
  const showHeader = step === "vault" || step === "quote" || step === "ready" || step === "paying" || step === "settled";
  const showAmount = step === "quote" || step === "ready" || step === "paying" || step === "settled";
  const showMethod = step === "quote" || step === "ready" || step === "paying" || step === "settled";
  const showCta = step === "ready" || step === "paying" || step === "settled";

  return (
    <div
      className="relative w-[348px] max-w-full bg-white rounded-[28px] overflow-hidden flex flex-col"
      style={{
        boxShadow:
          "0 30px 60px -20px rgba(15,23,42,0.35), 0 12px 28px -12px rgba(15,23,42,0.25)",
        minHeight: 485,
      }}
    >
      {/* Top — merchant identity */}
      <div className="flex flex-col items-center pt-10 pb-2 px-6 transition-opacity duration-500"
        style={{ opacity: showHeader ? 1 : 0 }}
      >
        <div
          className="relative w-[96px] h-[96px] rounded-full flex items-center justify-center"
          style={{ background: "#49DBC8" }}
        >
          <ShopGlyph size={42} />
        </div>
        <p className="mt-3 text-[16px] font-medium text-black leading-[24px]">
          {MERCHANT}
        </p>
      </div>

      {/* Amount */}
      <div className="text-center px-6 transition-all duration-500"
        style={{
          opacity: showAmount ? 1 : 0,
          transform: showAmount ? "translateY(0)" : "translateY(8px)",
        }}
      >
        <p className="font-bold text-[32px] text-black leading-[40px] tabular-nums tracking-tight">
          ${" "}{AMOUNT.toFixed(2)}
        </p>
        <p className="mt-1 text-[14px] text-[#888] leading-[24px]">
          Pay {MERCHANT}
        </p>
      </div>

      {/* Method */}
      <div className="px-[22px] mt-6 transition-all duration-500"
        style={{
          opacity: showMethod ? 1 : 0,
          transform: showMethod ? "translateY(0)" : "translateY(8px)",
        }}
      >
        <p className="text-[12px] text-[#888] font-medium leading-[24px]">Pay using</p>
        <div className="mt-1 h-[44px] border border-[rgba(0,0,0,0.18)] rounded-[10px] px-3 flex items-center gap-3">
          <USDCxBadge />
          <span className="text-[15px] font-medium text-black">USDCx (Movement)</span>
          <span className="ml-auto text-[10px] font-mono uppercase tracking-wider text-[#888]">
            ↓
          </span>
        </div>
      </div>

      {/* CTA */}
      <div className="px-[22px] mt-4 transition-all duration-500"
        style={{
          opacity: showCta ? 1 : 0,
          transform: showCta ? "translateY(0)" : "translateY(8px)",
        }}
      >
        <CtaButton step={step} onPay={onPay} />
      </div>

      {/* Empty / placeholder state */}
      {!showHeader && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-8 gap-3 text-[#888]">
          <span className="w-12 h-12 rounded-2xl border-2 border-dashed border-gray-200 flex items-center justify-center">
            <ShopGlyph size={22} />
          </span>
          <p className="text-[13px] leading-relaxed">
            Run the snippet on the left to spawn a payment widget.
          </p>
        </div>
      )}

      {/* Footer — Powered by Stableyard */}
      <div className="mt-auto px-6 py-3 border-t border-[rgba(17,17,17,0.08)] flex items-center justify-center gap-2">
        <span className="text-[11px] text-[rgba(0,0,0,0.4)] font-medium">
          Powered by
        </span>
        <span className="inline-flex items-center gap-1.5">
          <StableyardMark size={12} />
          <span className="text-[11px] font-bold tracking-tight text-[rgba(0,0,0,0.7)]">
            Stableyard
          </span>
        </span>
      </div>
    </div>
  );
}

function CtaButton({
  step,
  onPay,
}: {
  step: StepName;
  onPay: () => void;
}) {
  if (step === "settled") {
    return (
      <div
        className="h-[44px] rounded-[10px] flex items-center justify-center gap-2 text-white text-[15px] font-medium"
        style={{ background: "#0A8A55" }}
      >
        <CheckIcon size={16} />
        Paid · Settled
      </div>
    );
  }
  if (step === "paying") {
    return (
      <div
        className="h-[44px] rounded-[10px] flex items-center justify-center gap-2 text-white text-[15px] font-medium"
        style={{ background: "#1A1A1A" }}
      >
        <span className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
        Confirming…
      </div>
    );
  }
  return (
    <button
      onClick={onPay}
      className="w-full h-[44px] rounded-[10px] bg-black text-white text-[15px] font-medium hover:bg-[#1A1A1A] transition-colors"
      style={{ boxShadow: SHADOW.subtle }}
    >
      Pay Now
    </button>
  );
}

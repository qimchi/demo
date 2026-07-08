"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { StableyardMark } from "@/components/icons";
import { D, POPX } from "@/lib/tokens";

// ─── Tokens ────────────────────────────────────────────────────────────────
// Dark-suite palette, kept as inline constants so this body stays self-contained.
// The Dope pay identity stays black; the modal shell wraps it with the header +
// "Powered by stableyard" footer.

const C = {
  bg: D.surface2,
  bgSubtle: D.raised,
  ink: D.text,
  textSub: D.dim,
  textMuted: D.faint,
  border: D.line,
  borderHov: D.lineActive,
  primary: POPX.black, // Dope black identity CTA
  primaryHv: D.raised,
  verified: "#5AA9FF",
};

const FONT = `var(--font-sans), "Schibsted Grotesk", -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif`;
const RADIUS = 12;

export interface PaymentIntroProps {
  amount: number; // USD, fixed
  recipient: string; // e.g. "popx@dope"
  onPayWithDope: () => void;
  onPayOnAddress: () => void;
  onConnectWallet: () => void;
  onPayWithWidget: () => void;
}

// Body-only payment-method picker. Header + footer come from the surrounding
// modal shell.
export function PaymentIntro({
  amount,
  recipient,
  onPayWithDope,
  onPayOnAddress,
  onConnectWallet,
  onPayWithWidget,
}: PaymentIntroProps) {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div
      style={{
        padding: "24px 24px 20px",
        display: "flex",
        flexDirection: "column",
        fontFamily: FONT,
      }}
    >
      {/* Amount hero */}
      <div style={{ textAlign: "center", marginBottom: 14 }}>
        <div
          style={{
            fontSize: 10,
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.16em",
            color: C.textMuted,
            marginBottom: 6,
          }}
        >
          Amount due
        </div>
        <div
          style={{
            fontSize: 44,
            fontWeight: 700,
            color: C.ink,
            lineHeight: 1.1,
            letterSpacing: "-0.03em",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          ${amount.toFixed(2)}
        </div>
      </div>

      {/* Recipient */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          marginBottom: 22,
        }}
      >
        <span
          style={{
            fontSize: 15,
            fontWeight: 500,
            color: C.textSub,
            letterSpacing: "-0.01em",
          }}
        >
          {recipient}
        </span>
        <VerifiedBadge />
      </div>

      {/* Primary CTA — Pay with Dope */}
      <button
        onClick={onPayWithDope}
        onMouseEnter={() => setHovered("dope")}
        onMouseLeave={() => setHovered(null)}
        style={{
          width: "100%",
          padding: "15px 20px",
          borderRadius: RADIUS,
          border: "1px solid transparent",
          background: hovered === "dope" ? C.primaryHv : C.primary,
          color: "#fff",
          fontSize: 15,
          fontWeight: 600,
          fontFamily: FONT,
          letterSpacing: "-0.01em",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          boxShadow: "0 10px 24px -14px rgba(10,10,10,0.7)",
          transition: "background-color 0.15s ease",
        }}
      >
        <DopeLogo size={20} />
        Pay with Dope
      </button>
      <p
        style={{
          margin: "8px 0 18px",
          fontSize: 13,
          color: C.textMuted,
          textAlign: "center",
        }}
      >
        Fast checkout from your Dope account
      </p>

      {/* OR divider */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div style={{ flex: 1, height: 1, background: C.border }} />
        <span style={{ fontSize: 12, color: C.textMuted, fontWeight: 500 }}>
          or
        </span>
        <div style={{ flex: 1, height: 1, background: C.border }} />
      </div>

      {/* Secondary methods */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <SecondaryRow
          label="Pay with Stableyard"
          sublabel="USDT on Movement · powered by the widget"
          icon={<StableyardMark size={18} />}
          hovered={hovered === "widget"}
          onMouseEnter={() => setHovered("widget")}
          onMouseLeave={() => setHovered(null)}
          onClick={onPayWithWidget}
        />
        <SecondaryRow
          label="Pay on address"
          sublabel="Send from any wallet or exchange"
          icon={<LinkGlyph />}
          hovered={hovered === "address"}
          onMouseEnter={() => setHovered("address")}
          onMouseLeave={() => setHovered(null)}
          onClick={onPayOnAddress}
        />
        <SecondaryRow
          label="Connect wallet"
          sublabel="MetaMask, Phantom, Coinbase & more"
          icon={<WalletsGlyph />}
          hovered={hovered === "wallet"}
          onMouseEnter={() => setHovered("wallet")}
          onMouseLeave={() => setHovered(null)}
          onClick={onConnectWallet}
        />
      </div>

      {/* Trust tag */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          marginTop: 18,
        }}
      >
        <LockIcon />
        <span style={{ fontSize: 12, color: C.textMuted }}>
          Secure, private, non-custodial
        </span>
      </div>
    </div>
  );
}

/* ─── Subcomponents ──────────────────────────────────────────────────────── */

function SecondaryRow({
  label,
  sublabel,
  icon,
  hovered,
  onClick,
  onMouseEnter,
  onMouseLeave,
}: {
  label: string;
  sublabel: string;
  icon: React.ReactNode;
  hovered: boolean;
  onClick: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}) {
  return (
    <button
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        justifyContent: "space-between",
        width: "100%",
        padding: "12px 14px",
        borderRadius: RADIUS,
        background: hovered ? C.bgSubtle : "transparent",
        border: `1px solid ${hovered ? C.borderHov : C.border}`,
        cursor: "pointer",
        textAlign: "left",
        transition: "all 0.12s ease",
        fontFamily: FONT,
      }}
    >
      <span
        aria-hidden
        style={{
          flexShrink: 0,
          width: 36,
          height: 36,
          borderRadius: 10,
          border: `1px solid ${D.lineHi}`,
          background: D.raised,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icon}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: C.ink,
            lineHeight: 1.3,
          }}
        >
          {label}
        </div>
        <div style={{ fontSize: 13, color: C.textSub, marginTop: 2 }}>
          {sublabel}
        </div>
      </div>
      <ChevronRight color={hovered ? C.ink : C.textMuted} />
    </button>
  );
}

/* ─── Icons ──────────────────────────────────────────────────────────────── */

function VerifiedBadge() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      style={{ flexShrink: 0 }}
    >
      <path
        d="M9.5 2.1c1.4-1.5 3.6-1.5 5 0l.6.7c.5.5 1.2.8 1.9.8h.9c2 0 3.6 1.6 3.6 3.6v.9c0 .7.3 1.4.8 1.9l.7.6c1.5 1.4 1.5 3.6 0 5l-.7.6c-.5.5-.8 1.2-.8 1.9v.9c0 2-1.6 3.6-3.6 3.6h-.9c-.7 0-1.4.3-1.9.8l-.6.7c-1.4 1.5-3.6 1.5-5 0l-.6-.7c-.5-.5-1.2-.8-1.9-.8h-.9c-2 0-3.6-1.6-3.6-3.6v-.9c0-.7-.3-1.4-.8-1.9l-.7-.6c-1.5-1.4-1.5-3.6 0-5l.7-.6c.5-.5.8-1.2.8-1.9v-.9c0-2 1.6-3.6 3.6-3.6H7c.7 0 1.4-.3 1.9-.8l.6-.7z"
        fill={C.verified}
      />
      <path
        d="M8 12.4l2.5 2.5 5.5-6"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Render the real Dope mascot from /public. <img> keeps the asset canonical
// — same file used by the rest of the Dope wallet UI.
export function DopeLogo({ size = 20 }: { size?: number }) {
  return (
    <img
      src="/DopeIcon.svg"
      alt=""
      aria-hidden
      width={size}
      height={size}
      style={{ width: size, height: size, objectFit: "contain", display: "block" }}
    />
  );
}

// Chain/link glyph — "Pay on address".
function LinkGlyph() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke={C.ink}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 13a5 5 0 0 0 7.07 0l2.83-2.83a5 5 0 0 0-7.07-7.07L11.5 4.5" />
      <path d="M14 11a5 5 0 0 0-7.07 0L4.1 13.83a5 5 0 0 0 7.07 7.07l1.32-1.32" />
    </svg>
  );
}

// Stacked-wallets glyph — "Connect wallet".
function WalletsGlyph() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke={C.ink}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="7" width="18" height="13" rx="2.5" />
      <path d="M16 12.5h2.5" />
      <path d="M6 7V5.5A2 2 0 0 1 8 3.5h9" />
    </svg>
  );
}

function ChevronRight({ color }: { color: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke={C.textMuted}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0110 0v4" />
    </svg>
  );
}

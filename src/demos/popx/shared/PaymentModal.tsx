"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeftIcon,
  CheckIcon,
  CloseIcon,
  StableyardStar,
} from "@/components/icons";
import { D, SIGNAL, POPX } from "@/lib/tokens";

// The real Stableyard widget bundles wallet SDKs that touch browser APIs, so
// it must load client-only (never prerendered). Settles as USDT on Movement.
const MovementDepositWidget = dynamic(
  () => import("@/demos/live-deposit/MovementDepositWidget"),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          minHeight: 360,
          display: "grid",
          placeItems: "center",
          fontSize: 13,
          color: D.faint,
        }}
      >
        Loading Stableyard widget…
      </div>
    ),
  }
);
import type { Network } from "@/data/tokens";
import { fakeAddress } from "@/data/tokens";
import { useSpeed } from "@/context/DemoContext";
import { wait } from "@/utils/timing";
import { TokenNetworkSelector } from "./TokenNetworkSelector";
import { StablecoinPayment } from "./StablecoinPayment";
import { Receipt } from "./Receipt";
import { PaymentIntro } from "./PaymentIntro";
import { DopeQRPay } from "./DopeQRPay";
import { type Product } from "./products";
import type { PopxToken } from "./popxTokens";
import { WALLETS, EXTERNAL_WALLETS, type WalletId } from "./wallets";
import { WalletMark } from "./WalletMark";

type Step =
  | "intro"
  | "dope-request"
  | "wallet-select"
  | "wallet-pay"
  | "widget"
  | "select"
  | "pay"
  | "receipt";

const C = {
  bg: D.surface2,
  bgSubtle: D.raised,
  ink: D.text,
  textSub: D.dim,
  textMuted: D.faint,
  border: D.line,
  borderHov: D.lineActive,
  // Merchant "proceed" CTAs (generate address, return to store) go PopX yellow.
  primary: POPX.yellow,
  primaryInk: POPX.black,
};

const FONT = `var(--font-sans), "Schibsted Grotesk", -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif`;
const RADIUS = 12;

export function PaymentModal({
  open,
  onClose,
  onComplete,
  items,
  subtotalCents,
  taxCents = 0,
  recipient = "popx@dope",
}: {
  open: boolean;
  onClose: () => void;
  onComplete: () => void;
  items: { product: Product; qty: number }[];
  subtotalCents: number;
  taxCents?: number;
  recipient?: string;
}) {
  const totalCents = subtotalCents + taxCents;
  const [step, setStep] = useState<Step>("intro");
  const [token, setToken] = useState<PopxToken>("USDT");
  const [network, setNetwork] = useState<Network>("MOVE");
  // Tracks which path we're on so the receipt can label the source correctly.
  const [paidVia, setPaidVia] = useState<
    "dope" | "address" | "wallet" | "widget"
  >("dope");
  // Active wallet identity for the wallet-pay step (external wallets only —
  // Dope has its own dedicated dope-request step).
  const [wallet, setWallet] = useState<WalletId>("dope");

  // ESC closes the modal.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Reset state every time the modal opens fresh.
  useEffect(() => {
    if (open) {
      setStep("intro");
      setToken("USDT");
      setNetwork("MOVE");
      setPaidVia("dope");
      setWallet("dope");
    }
  }, [open]);

  // Client-only receipt number so SSR prerender + first hydration match. MUST
  // be declared before the early return so hook order stays stable.
  const [receiptNumber, setReceiptNumber] = useState("084417");
  useEffect(() => {
    setReceiptNumber(String(Date.now()).slice(-6));
  }, []);

  if (!open) return null;

  const stepTitles: Record<Step, string> = {
    intro: "Payment",
    "dope-request": "Pay with Dope",
    "wallet-select": "Connect wallet",
    "wallet-pay": `Pay with ${WALLETS[wallet].name}`,
    widget: "Pay with Stableyard",
    select: "Pay on address",
    pay: "Awaiting payment",
    receipt: "Receipt",
  };
  const backTargets: Partial<Record<Step, Step>> = {
    "dope-request": "intro",
    "wallet-select": "intro",
    "wallet-pay": "wallet-select",
    widget: "intro",
    select: "intro",
    pay: "select",
  };
  const backTo = backTargets[step];

  const address = fakeAddress(network);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ fontFamily: FONT }}
    >
      <button
        aria-label="Close payment"
        onClick={onClose}
        className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
      />
      <div
        className="relative w-full flex flex-col max-h-[90vh] overflow-hidden"
        style={{
          maxWidth: 440,
          background: C.bg,
          border: `1px solid ${D.lineHi}`,
          borderRadius: 20,
          boxShadow:
            "0 1px 0 rgba(255,255,255,0.6) inset, 0 28px 70px -24px rgba(16,24,40,0.35), 0 8px 24px -12px rgba(16,24,40,0.18)",
        }}
      >
        <ModalHeader
          title={stepTitles[step]}
          onClose={onClose}
          onBack={backTo ? () => setStep(backTo) : undefined}
        />

        <div className="flex-1 min-h-0 overflow-y-auto">
          {step === "intro" && (
            <PaymentIntro
              amount={totalCents / 100}
              recipient={recipient}
              onPayWithDope={() => {
                setPaidVia("dope");
                setWallet("dope");
                setStep("dope-request");
              }}
              onPayOnAddress={() => {
                setPaidVia("address");
                setStep("select");
              }}
              onConnectWallet={() => {
                setPaidVia("wallet");
                setStep("wallet-select");
              }}
              onPayWithWidget={() => {
                setPaidVia("widget");
                setStep("widget");
              }}
            />
          )}

          {step === "widget" && (
            <div style={{ padding: "16px 16px 8px" }}>
              <MovementDepositWidget
                amount={totalCents / 100}
                onSettled={() => setStep("receipt")}
              />
            </div>
          )}

          {step === "dope-request" && (
            <div style={{ padding: "16px 16px 8px" }}>
              <DopeQRPay
                amountCents={totalCents}
                recipient={recipient}
                onSettled={() => setStep("receipt")}
                enableHandleInput
              />
            </div>
          )}

          {step === "wallet-select" && (
            <WalletSelectBody
              onPick={(w) => {
                setWallet(w);
                setStep("wallet-pay");
              }}
            />
          )}

          {step === "wallet-pay" && (
            <WalletPayBody
              wallet={wallet}
              amountCents={totalCents}
              recipient={recipient}
              onSettled={() => setStep("receipt")}
            />
          )}

          {step === "select" && (
            <SelectBody
              token={token}
              network={network}
              setToken={setToken}
              setNetwork={setNetwork}
              onContinue={() => setStep("pay")}
            />
          )}

          {step === "pay" && (
            <div style={{ padding: "20px 24px 24px" }}>
              <StablecoinPayment
                amountCents={totalCents}
                token={token}
                network={network}
                onSettled={() => setStep("receipt")}
                qrSize={172}
              />
            </div>
          )}

          {step === "receipt" && (
            <div style={{ padding: "20px 24px 24px" }}>
              <Receipt
                variant="card"
                items={items}
                subtotalCents={subtotalCents}
                taxCents={taxCents}
                totalCents={totalCents}
                token={paidVia === "address" ? token : "USDT"}
                network={paidVia === "address" ? network : "MOVE"}
                address={address}
                receiptNumber={receiptNumber}
              />
              <p
                style={{
                  marginTop: 12,
                  textAlign: "center",
                  fontSize: 12,
                  color: C.textMuted,
                }}
              >
                {paidVia === "dope" && "Paid via Dope · 1-tap from your wallet."}
                {paidVia === "wallet" &&
                  `Paid via ${WALLETS[wallet].name} · approved on Movement.`}
                {paidVia === "address" &&
                  "Paid via Stableyard address · settled on-chain."}
                {paidVia === "widget" &&
                  "Paid via Stableyard widget · settled as USDT on Movement."}
              </p>
              <button
                onClick={onComplete}
                style={{
                  marginTop: 16,
                  width: "100%",
                  padding: "14px 20px",
                  borderRadius: RADIUS,
                  border: "none",
                  background: C.primary,
                  color: C.primaryInk,
                  fontSize: 15,
                  fontWeight: 700,
                  fontFamily: FONT,
                  letterSpacing: "-0.01em",
                  cursor: "pointer",
                }}
              >
                Return to store
              </button>
            </div>
          )}
        </div>

        <ModalFooter />
      </div>
    </div>
  );
}

/* ─── Shell pieces ───────────────────────────────────────────────────────── */

function ModalHeader({
  title,
  onClose,
  onBack,
}: {
  title: string;
  onClose: () => void;
  onBack?: () => void;
}) {
  return (
    <header
      style={{
        position: "relative",
        padding: "20px 24px",
        borderBottom: `1px solid ${C.border}`,
        textAlign: "center",
      }}
    >
      {onBack && (
        <button
          onClick={onBack}
          aria-label="Back"
          style={{
            position: "absolute",
            top: "50%",
            left: 16,
            transform: "translateY(-50%)",
            width: 32,
            height: 32,
            border: "none",
            background: "transparent",
            borderRadius: 8,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            color: C.textSub,
          }}
        >
          <ArrowLeftIcon size={16} />
        </button>
      )}
      <h2
        style={{
          margin: 0,
          fontSize: 17,
          fontWeight: 600,
          color: C.ink,
          letterSpacing: "-0.01em",
        }}
      >
        {title}
      </h2>
      <button
        onClick={onClose}
        aria-label="Close"
        style={{
          position: "absolute",
          top: "50%",
          right: 16,
          transform: "translateY(-50%)",
          width: 32,
          height: 32,
          border: "none",
          background: "transparent",
          borderRadius: 8,
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          color: C.textSub,
        }}
      >
        <CloseIcon size={16} />
      </button>
    </header>
  );
}

function ModalFooter() {
  return (
    <footer
      style={{
        padding: "14px 24px",
        borderTop: `1px solid ${C.border}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        background: C.bg,
      }}
    >
      <span style={{ fontSize: 12, color: C.textMuted }}>Powered by</span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
        <StableyardStar size={13} color="#2A2C33" />
        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: C.textSub,
            letterSpacing: "-0.01em",
          }}
        >
          stableyard
        </span>
      </span>
    </footer>
  );
}

/* ─── Wallet-select step (Connect wallet path) ───────────────────────────── */

function WalletSelectBody({ onPick }: { onPick: (w: WalletId) => void }) {
  return (
    <div
      style={{
        padding: "20px 24px 24px",
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      <p
        style={{
          margin: 0,
          fontSize: 13,
          color: C.textSub,
          lineHeight: 1.5,
        }}
      >
        Pick the wallet you want to pay from. You&rsquo;ll approve the
        transaction in your wallet — Stableyard never touches your keys.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {EXTERNAL_WALLETS.map((id) => (
          <WalletRow key={id} wallet={id} onClick={() => onPick(id)} />
        ))}
      </div>

      <p
        style={{
          margin: "4px 0 0",
          fontSize: 11,
          color: C.textMuted,
          textAlign: "center",
        }}
      >
        Don&rsquo;t see your wallet? Use{" "}
        <span style={{ color: C.ink, fontWeight: 600 }}>Pay on address</span>{" "}
        to send from anywhere.
      </p>
    </div>
  );
}

function WalletRow({
  wallet,
  onClick,
}: {
  wallet: WalletId;
  onClick: () => void;
}) {
  const w = WALLETS[wallet];
  return (
    <button
      onClick={onClick}
      className="popx-wallet-row"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        width: "100%",
        padding: "12px 14px",
        borderRadius: RADIUS,
        background: C.bg,
        border: `1px solid ${C.border}`,
        cursor: "pointer",
        textAlign: "left",
        transition: "all 0.12s ease",
        fontFamily: FONT,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = C.bgSubtle;
        e.currentTarget.style.borderColor = C.borderHov;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = C.bg;
        e.currentTarget.style.borderColor = C.border;
      }}
    >
      <WalletMark wallet={wallet} size={36} />
      <span style={{ flex: 1, minWidth: 0 }}>
        <span
          style={{
            display: "block",
            fontSize: 14,
            fontWeight: 600,
            color: C.ink,
            lineHeight: 1.3,
          }}
        >
          {w.name}
        </span>
        <span
          style={{
            display: "block",
            fontSize: 11,
            color: C.textMuted,
            marginTop: 1,
          }}
        >
          Detected
        </span>
      </span>
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke={C.textMuted}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ flexShrink: 0 }}
      >
        <path d="M9 18l6-6-6-6" />
      </svg>
    </button>
  );
}

/* ─── Wallet-pay step (Dope or external) ─────────────────────────────────── */

function WalletPayBody({
  wallet,
  amountCents,
  recipient,
  onSettled,
}: {
  wallet: WalletId;
  amountCents: number;
  recipient: string;
  onSettled: () => void;
}) {
  type Stage = "connecting" | "approving" | "settled";
  const [stage, setStage] = useState<Stage>("connecting");
  const speed = useSpeed();
  const w = WALLETS[wallet];

  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        await wait(1100, speed, ac.signal);
        setStage("approving");
        await wait(1100, speed, ac.signal);
        setStage("settled");
        await wait(700, speed, ac.signal);
        onSettled();
      } catch {
        // aborted — fine
      }
    })();
    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lines: Record<Stage, { title: string; sub: string }> = {
    connecting: {
      title: `Connecting to ${w.name}…`,
      sub: "Open your wallet to continue.",
    },
    approving: {
      title: `Confirm in ${w.name}`,
      sub: "Review the request and approve to settle the payment.",
    },
    settled: {
      title: "Paid",
      sub: `Settled to ${recipient}.`,
    },
  };
  const { title, sub } = lines[stage];

  return (
    <div
      style={{
        padding: "32px 24px 28px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 18,
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            fontSize: 34,
            fontWeight: 700,
            color: C.ink,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          ${(amountCents / 100).toFixed(2)}
        </div>
        <div
          style={{
            marginTop: 6,
            fontSize: 13,
            color: C.textSub,
            letterSpacing: "-0.01em",
          }}
        >
          to {recipient}
        </div>
      </div>

      <WalletPulse wallet={wallet} stage={stage} />

      <div style={{ textAlign: "center", maxWidth: 280 }}>
        <p
          style={{
            margin: 0,
            fontSize: 14,
            fontWeight: 600,
            color: C.ink,
          }}
        >
          {title}
        </p>
        <p
          style={{
            margin: "4px 0 0",
            fontSize: 12,
            color: C.textMuted,
            lineHeight: 1.5,
          }}
        >
          {sub}
        </p>
      </div>
    </div>
  );
}

function WalletPulse({
  wallet,
  stage,
}: {
  wallet: WalletId;
  stage: "connecting" | "approving" | "settled";
}) {
  if (stage === "settled") {
    return (
      <div
        className="sy-pop"
        style={{
          width: 84,
          height: 84,
          borderRadius: "50%",
          background: SIGNAL.base,
          color: SIGNAL.text,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: SIGNAL.glow,
        }}
      >
        <CheckIcon size={36} />
      </div>
    );
  }
  return (
    <div
      style={{
        position: "relative",
        width: 84,
        height: 84,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <span
        aria-hidden
        className="absolute inset-0 rounded-full animate-ping"
        style={{ background: SIGNAL.soft }}
      />
      <WalletMark wallet={wallet} size={64} />
    </div>
  );
}

/* ─── Pay-on-address (token + network) step ─────────────────────────────── */

function SelectBody({
  token,
  network,
  setToken,
  setNetwork,
  onContinue,
}: {
  token: PopxToken;
  network: Network;
  setToken: (t: PopxToken) => void;
  setNetwork: (n: Network) => void;
  onContinue: () => void;
}) {
  return (
    <div style={{ padding: "20px 24px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
      <p
        style={{
          margin: 0,
          fontSize: 13,
          color: C.textSub,
          lineHeight: 1.5,
        }}
      >
        Choose how you want to send digital dollars. Stableyard generates a
        one-time address scoped to this order.
      </p>

      <TokenNetworkSelector
        token={token}
        network={network}
        onTokenChange={setToken}
        onNetworkChange={setNetwork}
      />

      <button
        onClick={onContinue}
        style={{
          marginTop: 4,
          width: "100%",
          padding: "14px 20px",
          borderRadius: RADIUS,
          border: "none",
          background: C.primary,
          color: C.primaryInk,
          fontSize: 15,
          fontWeight: 700,
          fontFamily: FONT,
          letterSpacing: "-0.01em",
          cursor: "pointer",
        }}
      >
        Generate payment address
      </button>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { FakeQR } from "@/demos/components/FakeQR";
import { fakeAddress } from "@/data/tokens";
import { useSpeed } from "@/context/DemoContext";
import { wait } from "@/utils/timing";
import { CheckIcon } from "@/components/icons";
import { D, SIGNAL, POPX } from "@/lib/tokens";
import { DopeLogo } from "./PaymentIntro";
import { formatCents } from "./products";
import { shortenAddress } from "./popxTokens";

type Stage = "request" | "sent" | "approving" | "settled";

const COUNTDOWN_SECONDS = 600;

// Blue used only for the "waiting" status dot — a small semantic chip color.
const WAIT_BLUE = "#5AA9FF";

// Dope-branded payment widget. Two modes:
// - kiosk (default)              → scan-only. Auto-advances as if the customer
//                                  scanned with their Dope app.
// - enableHandleInput (online)   → adds a "Drop your Dope handle" input that
//                                  pushes a request to the app. Either route
//                                  converges on approving → settled.
// Clean light card for the light suite — near-black ink, a hairline-framed
// scannable QR medallion, and Dope's black identity kept as small accents.
export function DopeQRPay({
  amountCents,
  recipient,
  onSettled,
  enableHandleInput = false,
}: {
  amountCents: number;
  recipient: string;
  onSettled?: () => void;
  enableHandleInput?: boolean;
}) {
  const [stage, setStage] = useState<Stage>("request");
  const [handle, setHandle] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SECONDS);
  const speed = useSpeed();
  const onSettledRef = useRef(onSettled);
  onSettledRef.current = onSettled;
  const address = fakeAddress("MOVE");

  // Cosmetic countdown — pauses once settled.
  useEffect(() => {
    if (stage === "settled") return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [stage]);

  // Stage-driven auto-advance. Each effect run owns its own AbortController
  // so transitioning early (e.g. user submits a handle while in "request")
  // cleanly cancels the previous timer.
  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        if (stage === "request") {
          // Simulate the customer pulling out their Dope app and scanning.
          await wait(4200, speed, ac.signal);
          setStage("approving");
        } else if (stage === "sent") {
          // Push request acknowledged on the device.
          await wait(1500, speed, ac.signal);
          setStage("approving");
        } else if (stage === "approving") {
          await wait(1900, speed, ac.signal);
          setStage("settled");
          await wait(700, speed, ac.signal);
          onSettledRef.current?.();
        }
      } catch {
        // aborted — fine
      }
    })();
    return () => ac.abort();
  }, [stage, speed]);

  function submitHandle(e: React.FormEvent) {
    e.preventDefault();
    if (stage !== "request") return;
    const trimmed = handle.trim().replace(/^@/, "");
    if (!trimmed) return;
    const normalized = trimmed.includes("@") ? trimmed : `${trimmed}@dope`;
    setSentTo(normalized);
    setStage("sent");
  }

  return (
    <div
      className="flex flex-col items-center gap-5 w-full max-w-[380px] mx-auto rounded-2xl px-6 py-6"
      style={{
        background: D.surface,
        border: `1px solid ${D.line}`,
        boxShadow:
          "0 1px 0 rgba(255,255,255,0.7) inset, 0 18px 44px -22px rgba(16,24,40,0.28)",
      }}
    >
      <div
        className="inline-flex items-center gap-2 rounded-full pl-1.5 pr-3 py-1"
        style={{ background: POPX.black }}
      >
        <span
          className="w-6 h-6 rounded-full flex items-center justify-center"
          style={{ background: "#fff" }}
        >
          <DopeLogo size={16} />
        </span>
        <span className="text-[13px] font-extrabold tracking-[-0.01em]" style={{ color: "#fff" }}>
          Pay with Dope
        </span>
      </div>

      <div className="text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: D.faint }}>
          {stage === "settled" ? "Paid" : "Amount due"}
        </p>
        <p
          className="mt-1 tabular-nums leading-none"
          style={{ fontSize: 34, fontWeight: 700, letterSpacing: "-0.03em", color: D.text }}
        >
          {formatCents(amountCents)}
        </p>
        <p className="mt-1 text-[12px]" style={{ color: D.dim }}>to {recipient}</p>
      </div>

      {/* QR is only shown in "request" — once a request is sent or being
          approved we replace it with a focused pending state. A light medallion
          keeps the code high-contrast and scannable on the black card. */}
      {stage === "request" ? (
        <>
          <div className="relative rounded-2xl" style={{ background: "#FFFFFF", border: `1px solid ${D.line}`, padding: 14 }}>
            <div className="relative">
              <FakeQR seed={address} size={208} />
              <div className="absolute inset-0 flex items-center justify-center" aria-hidden>
                <span
                  className="flex items-center justify-center"
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 14,
                    background: POPX.black,
                    boxShadow: "0 0 0 2px #fff",
                  }}
                >
                  <DopeLogo size={30} />
                </span>
              </div>
            </div>
            <CornerBrackets />
          </div>
          <p className="text-[12px] -mt-1" style={{ color: D.dim }}>
            Scan with your Dope app to pay
          </p>

          {enableHandleInput && (
            <>
              <div className="flex items-center gap-3 w-full">
                <div className="flex-1 h-px" style={{ background: D.line }} />
                <span className="font-mono text-[11px]" style={{ color: D.faint }}>or</span>
                <div className="flex-1 h-px" style={{ background: D.line }} />
              </div>

              <form onSubmit={submitHandle} className="w-full flex flex-col gap-2">
                <label className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: D.faint }}>
                  Send request to a Dope handle
                </label>
                <div
                  className="flex items-stretch rounded-lg overflow-hidden transition-colors"
                  style={{ background: D.surface2, border: `1px solid ${D.line}` }}
                >
                  <span
                    className="flex items-center px-3 text-[14px] font-medium select-none"
                    style={{ color: D.faint, borderRight: `1px solid ${D.line}` }}
                  >
                    @
                  </span>
                  <input
                    type="text"
                    inputMode="email"
                    autoComplete="off"
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    placeholder="qimchi"
                    className="flex-1 min-w-0 px-3 py-2.5 text-[13px] outline-none bg-transparent"
                    style={{ color: D.text }}
                  />
                  <button
                    type="submit"
                    disabled={!handle.trim()}
                    className="px-4 text-[12px] font-bold tracking-wide transition-colors disabled:cursor-not-allowed"
                    style={
                      handle.trim()
                        ? { background: POPX.yellow, color: POPX.black }
                        : { background: D.raised, color: D.faint }
                    }
                  >
                    Send
                  </button>
                </div>
                <p className="text-[10px]" style={{ color: D.faint }}>
                  We&rsquo;ll push a request to that user&rsquo;s Dope app.
                </p>
              </form>
            </>
          )}
        </>
      ) : (
        <PendingBlock stage={stage} sentTo={sentTo} />
      )}

      {stage === "request" && <StatusRow secondsLeft={secondsLeft} />}

      <div
        className="w-full pt-2 mt-1 flex items-center justify-between"
        style={{ borderTop: `1px solid ${D.line}` }}
      >
        <span className="font-mono text-[10px]" style={{ color: D.faint }}>
          {shortenAddress(address, 4, 4)}
        </span>
        <span className="text-[10px]" style={{ color: D.faint }}>
          {stage === "settled"
            ? "Powered by Dope"
            : "Don't have Dope? Use another wallet."}
        </span>
      </div>
    </div>
  );
}

/* ───── Corner brackets framing the QR tile (scanner look). ───── */

function CornerBrackets() {
  const leg = 18;
  const w = 2;
  const off = 6;
  const col = POPX.black;
  const base: React.CSSProperties = {
    position: "absolute",
    width: leg,
    height: leg,
    pointerEvents: "none",
  };
  return (
    <div aria-hidden>
      <span
        style={{
          ...base,
          top: off,
          left: off,
          borderTop: `${w}px solid ${col}`,
          borderLeft: `${w}px solid ${col}`,
          borderTopLeftRadius: 5,
        }}
      />
      <span
        style={{
          ...base,
          top: off,
          right: off,
          borderTop: `${w}px solid ${col}`,
          borderRight: `${w}px solid ${col}`,
          borderTopRightRadius: 5,
        }}
      />
      <span
        style={{
          ...base,
          bottom: off,
          left: off,
          borderBottom: `${w}px solid ${col}`,
          borderLeft: `${w}px solid ${col}`,
          borderBottomLeftRadius: 5,
        }}
      />
      <span
        style={{
          ...base,
          bottom: off,
          right: off,
          borderBottom: `${w}px solid ${col}`,
          borderRight: `${w}px solid ${col}`,
          borderBottomRightRadius: 5,
        }}
      />
    </div>
  );
}

/* ───── Pending block — replaces the QR once the customer has scanned or
 * we've pushed a handle request. ───────────────────────────────────────── */

function PendingBlock({
  stage,
  sentTo,
}: {
  stage: Stage;
  sentTo: string | null;
}) {
  if (stage === "settled") {
    return (
      <div className="flex flex-col items-center gap-2.5">
        <span
          className="sy-pop w-16 h-16 rounded-full flex items-center justify-center"
          style={{ background: SIGNAL.base, color: SIGNAL.text, boxShadow: SIGNAL.glow }}
        >
          <CheckIcon size={28} />
        </span>
        <p className="text-[14px] font-bold" style={{ color: D.text }}>Settled to merchant</p>
        <p className="text-[11px]" style={{ color: D.faint }}>Receipt issued instantly.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative w-16 h-16 flex items-center justify-center">
        <span
          aria-hidden
          className="absolute inset-0 rounded-full animate-ping"
          style={{ background: "rgba(10,11,14,0.05)" }}
        />
        <span
          className="w-12 h-12 rounded-2xl flex items-center justify-center"
          style={{ background: D.surface2, border: `1px solid ${D.lineHi}` }}
        >
          <DopeLogo size={26} />
        </span>
      </div>
      <div className="text-center">
        <p className="text-[14px] font-bold" style={{ color: D.text }}>
          {stage === "sent"
            ? `Request sent to @${sentTo}`
            : "Confirm in your Dope app"}
        </p>
        <p className="text-[11px] mt-1 max-w-[280px]" style={{ color: D.dim }}>
          {stage === "sent"
            ? "Tap the notification on your phone to approve."
            : "Review the payment details and tap Approve."}
        </p>
      </div>
    </div>
  );
}

function StatusRow({ secondsLeft }: { secondsLeft: number }) {
  return (
    <div
      className="w-full rounded-lg px-3 py-2 flex items-center gap-2.5"
      style={{ background: D.bg, border: `1px solid ${D.line}` }}
    >
      <span className="relative flex h-2 w-2 flex-shrink-0">
        <span
          className="absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping"
          style={{ background: WAIT_BLUE }}
        />
        <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: WAIT_BLUE }} />
      </span>
      <span className="text-[11px] font-medium flex-1" style={{ color: D.text }}>
        Waiting for scan or handle…
      </span>
      <span className="font-mono text-[10px] tabular-nums" style={{ color: D.faint }}>
        {formatCountdown(secondsLeft)}
      </span>
    </div>
  );
}

function formatCountdown(s: number): string {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

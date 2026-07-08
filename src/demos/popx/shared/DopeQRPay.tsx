"use client";

import { useEffect, useRef, useState } from "react";
import { FakeQR } from "@/demos/components/FakeQR";
import { fakeAddress } from "@/data/tokens";
import { useSpeed } from "@/context/DemoContext";
import { wait } from "@/utils/timing";
import { CheckIcon } from "@/components/icons";
import { BRAND, POPX, SHADOW } from "@/lib/tokens";
import { DopeLogo } from "./PaymentIntro";
import { formatCents } from "./products";
import { shortenAddress } from "./popxTokens";

type Stage = "request" | "sent" | "approving" | "settled";

const COUNTDOWN_SECONDS = 600;

// Dope-branded payment widget. Two modes:
// - kiosk (default)              → scan-only. Auto-advances as if the customer
//                                  scanned with their Dope app.
// - enableHandleInput (online)   → adds a "Drop your Dope handle" input that
//                                  pushes a request to the app. Either route
//                                  converges on approving → settled.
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
      className="flex flex-col items-center gap-5 w-full max-w-[380px] mx-auto bg-white border border-gray-200 rounded-2xl px-6 py-6"
      style={{ boxShadow: SHADOW.card }}
    >
      <div className="flex items-center gap-2">
        <DopeLogo size={22} />
        <span className="text-[15px] font-extrabold tracking-tight text-gray-900">
          Pay with Dope
        </span>
      </div>

      <div className="text-center">
        <p className="text-[10px] uppercase tracking-[0.16em] font-semibold text-gray-400">
          {stage === "settled" ? "Paid" : "Amount due"}
        </p>
        <p className="mt-1 text-[36px] font-extrabold tabular-nums tracking-tight text-gray-900 leading-none">
          {formatCents(amountCents)}
        </p>
        <p className="mt-1 text-[12px] text-gray-500">to {recipient}</p>
      </div>

      {/* QR is only shown in "request" — once a request is sent or being
          approved we replace it with a focused pending state. */}
      {stage === "request" ? (
        <>
          <div className="relative">
            <FakeQR seed={address} size={196} />
            <div
              className="absolute inset-0 flex items-center justify-center"
              aria-hidden
            >
              <span
                className="w-12 h-12 rounded-xl flex items-center justify-center bg-white border border-gray-200"
                style={{ boxShadow: SHADOW.subtle }}
              >
                <DopeLogo size={28} />
              </span>
            </div>
          </div>
          <p className="text-[11px] text-gray-500 -mt-1">
            Scan with your Dope app to pay
          </p>

          {enableHandleInput && (
            <>
              <div className="flex items-center gap-3 w-full">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="text-[11px] font-medium text-gray-400">or</span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>

              <form
                onSubmit={submitHandle}
                className="w-full flex flex-col gap-2"
              >
                <label className="text-[10px] uppercase tracking-[0.16em] font-semibold text-gray-400">
                  Send request to a Dope handle
                </label>
                <div
                  className="flex items-stretch rounded-lg border border-gray-200 bg-white overflow-hidden focus-within:border-gray-400 transition-colors"
                  style={{ boxShadow: SHADOW.subtle }}
                >
                  <span className="flex items-center px-3 text-[14px] text-gray-400 font-medium border-r border-gray-100 select-none">
                    @
                  </span>
                  <input
                    type="text"
                    inputMode="email"
                    autoComplete="off"
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    placeholder="qimchi"
                    className="flex-1 min-w-0 px-3 py-2.5 text-[13px] text-gray-900 outline-none bg-transparent placeholder-gray-400"
                  />
                  <button
                    type="submit"
                    disabled={!handle.trim()}
                    className="px-4 text-[12px] font-bold tracking-wide transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{
                      background: handle.trim() ? POPX.black : "#1A1A1A",
                      color: "#fff",
                    }}
                  >
                    Send
                  </button>
                </div>
                <p className="text-[10px] text-gray-400">
                  We&rsquo;ll push a request to that user&rsquo;s Dope app.
                </p>
              </form>
            </>
          )}
        </>
      ) : (
        <PendingBlock stage={stage} sentTo={sentTo} />
      )}

      {stage === "request" && (
        <StatusRow secondsLeft={secondsLeft} />
      )}

      <div className="w-full pt-2 mt-1 border-t border-gray-100 flex items-center justify-between">
        <span className="font-mono text-[10px] text-gray-400">
          {shortenAddress(address, 4, 4)}
        </span>
        <span className="text-[10px] text-gray-400">
          {stage === "settled"
            ? "Powered by Dope"
            : "Don't have Dope? Use another wallet."}
        </span>
      </div>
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
          className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center"
          style={{ boxShadow: "0 12px 28px -10px rgba(16,185,129,0.5)" }}
        >
          <CheckIcon size={28} />
        </span>
        <p className="text-[14px] font-bold text-gray-900">Settled to merchant</p>
        <p className="text-[11px] text-gray-500">Receipt issued instantly.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative w-16 h-16 flex items-center justify-center">
        <span
          aria-hidden
          className="absolute inset-0 rounded-full animate-ping"
          style={{ background: "rgba(26,26,26,0.10)" }}
        />
        <span
          className="w-12 h-12 rounded-2xl flex items-center justify-center"
          style={{ background: POPX.black }}
        >
          <DopeLogo size={26} />
        </span>
      </div>
      <div className="text-center">
        <p className="text-[14px] font-bold text-gray-900">
          {stage === "sent"
            ? `Request sent to @${sentTo}`
            : "Confirm in your Dope app"}
        </p>
        <p className="text-[11px] text-gray-500 mt-1 max-w-[280px]">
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
    <div className="w-full rounded-lg border border-gray-200 px-3 py-2 flex items-center gap-2.5 bg-white">
      <span className="relative flex h-2 w-2 flex-shrink-0">
        <span
          className="absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping"
          style={{ background: BRAND.blue }}
        />
        <span
          className="relative inline-flex rounded-full h-2 w-2"
          style={{ background: BRAND.blue }}
        />
      </span>
      <span className="text-[11px] font-medium text-gray-900 flex-1">
        Waiting for scan or handle…
      </span>
      <span className="text-[10px] tabular-nums text-gray-400 font-mono">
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

"use client";

import { useEffect, useRef } from "react";
import { StableyardWidgetMock } from "@/components/StableyardWidgetMock";
import { useSpeed } from "@/context/DemoContext";
import { wait } from "@/utils/timing";

// Recipient for this deposit flow. Funds settle as USDT on Movement.
export const DEPOSIT_RECIPIENT =
  "0x4306873b21d23230d78baf80d39ef6a3d2a0109c4e43bb720027250ae19f92a3";

export const MOVEMENT_USDCX = {
  chainId: 10002,
  token: "USDT",
  decimals: 6,
} as const;

// Terminal settlement payload surfaced to the scene so it can count the hero
// amount up to the settled value.
export type SettledResult = { sessionId: string; amount: number };

type Props = {
  amount?: number;
  onStatusChange?: (status: string) => void;
  onSettled?: (result: SettledResult) => void;
};

// Lightweight, non-connecting stand-in for the Stableyard widget. Auto-drives a
// deposit → accepted → settled sequence so the scene animates, with zero wallet
// infrastructure (no Privy / WalletConnect / SDKs).
export default function MovementDepositWidget({
  amount,
  onStatusChange,
  onSettled,
}: Props) {
  const speed = useSpeed();
  const settledAmount = amount ?? 500;
  const cb = useRef({ onStatusChange, onSettled });
  cb.current = { onStatusChange, onSettled };

  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        await wait(3600, speed, ac.signal);
        cb.current.onStatusChange?.("accepted");
        await wait(2200, speed, ac.signal);
        cb.current.onStatusChange?.("settled");
        cb.current.onSettled?.({
          sessionId: `sess_${settledAmount.toFixed(0)}`,
          amount: settledAmount,
        });
      } catch {
        /* aborted */
      }
    })();
    return () => ac.abort();
  }, [speed, settledAmount]);

  return (
    <StableyardWidgetMock
      amountUsd={settledAmount.toFixed(2)}
      recipient={DEPOSIT_RECIPIENT}
      currency="USDT"
    />
  );
}

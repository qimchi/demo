"use client";

import { StableyardWidget } from "@stableyard/widget";
import { BRAND } from "@/lib/tokens";

// Recipient + destination for this deposit flow. Funds settle as USDCx on
// Movement (chainId 10002). Token address/decimals are resolved by the
// Stableyard routing API from the symbol — decimals pinned to 6 to match
// Circle xReserve USDCx.
export const DEPOSIT_RECIPIENT =
  "0x4306873b21d23230d78baf80d39ef6a3d2a0109c4e43bb720027250ae19f92a3";

export const MOVEMENT_USDCX = {
  chainId: 10002,
  token: "USDCx",
  decimals: 6,
} as const;

type Props = {
  // Fixed settlement amount in USD/USDCx. Omit for an open (pay-any) deposit.
  amount?: number;
  onStatusChange?: (status: string) => void;
  onSettled?: (sessionId: string) => void;
};

export default function MovementDepositWidget({
  amount,
  onStatusChange,
  onSettled,
}: Props) {
  const destination =
    amount != null
      ? { ...MOVEMENT_USDCX, amount: amount.toFixed(2) }
      : MOVEMENT_USDCX;

  return (
    <StableyardWidget
      recipient={DEPOSIT_RECIPIENT}
      destination={destination}
      mode="inline"
      theme="light"
      reference="demo-live-deposit"
      // Polled status flips to "Payment accepted" once source funds are seen,
      // while order polling continues to a terminal status.
      softConfirmation
      appearance={{
        variables: {
          colorPrimary: BRAND.blue,
          colorBackground: "#ffffff",
          colorText: "#111111",
          colorTextSecondary: "#6B7280",
          colorBorder: "#E5E7EB",
          colorSuccess: "#059669",
          colorError: "#E53935",
          fontFamily: "var(--font-sans, Inter, system-ui, sans-serif)",
          borderRadius: "16px",
        },
      }}
      onStatusChange={(status) => onStatusChange?.(String(status))}
      onSuccess={(result) => onSettled?.(result.sessionId)}
      onError={(error) => console.error("[deposit] widget error", error)}
    />
  );
}

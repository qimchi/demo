/* eslint-disable @next/next/no-img-element */
import { WALLETS, type WalletId } from "./wallets";

// Compact rounded icon for a wallet identity. The Dope tile renders the real
// `/DopeIcon.svg` asset; the rest are colored squares with a bold initial.
export function WalletMark({
  wallet,
  size = 36,
}: {
  wallet: WalletId;
  size?: number;
}) {
  const w = WALLETS[wallet];
  const radius = Math.round(size * 0.28);

  if (w.customMark) {
    return (
      <span
        aria-hidden
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          background: w.bg,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <img
          src="/DopeIcon.svg"
          alt=""
          aria-hidden
          style={{
            width: Math.round(size * 0.7),
            height: Math.round(size * 0.7),
            objectFit: "contain",
          }}
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: w.bg,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#fff",
        fontSize: Math.round(size * 0.48),
        fontWeight: 800,
        letterSpacing: "-0.02em",
        flexShrink: 0,
        fontFamily: `-apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif`,
      }}
    >
      {w.letter ?? w.name[0]}
    </span>
  );
}

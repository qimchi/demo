// Wallet identities surfaced by the Connect Wallet flow inside the
// PaymentModal. Dope is the in-house wallet (uses the real DopeIcon
// asset). The others are mock identifiers for the sales-call demo.

export type WalletId =
  | "dope"
  | "metamask"
  | "phantom"
  | "coinbase"
  | "rainbow";

export type Wallet = {
  id: WalletId;
  name: string;
  /** Background of the rounded icon tile. */
  bg: string;
  /** Letter shown over the tile if this wallet has no custom mark. */
  letter?: string;
  /** When true, render `/DopeIcon.svg` over the tile instead of a letter. */
  customMark?: boolean;
};

export const WALLETS: Record<WalletId, Wallet> = {
  dope: {
    id: "dope",
    name: "Dope",
    bg: "#0A0A0A",
    customMark: true,
  },
  metamask: {
    id: "metamask",
    name: "MetaMask",
    bg: "#F6851B",
    letter: "M",
  },
  phantom: {
    id: "phantom",
    name: "Phantom",
    bg: "#AB9FF2",
    letter: "P",
  },
  coinbase: {
    id: "coinbase",
    name: "Coinbase Wallet",
    bg: "#0052FF",
    letter: "C",
  },
  rainbow: {
    id: "rainbow",
    name: "Rainbow",
    bg: "linear-gradient(135deg,#FF5C8D 0%,#FFB45C 24%,#FFEC5C 46%,#5CFF89 64%,#5CD0FF 80%,#A65CFF 100%)",
    letter: "R",
  },
};

/** External wallet picker — the Dope row is shown separately as the primary CTA. */
export const EXTERNAL_WALLETS: readonly WalletId[] = [
  "metamask",
  "phantom",
  "coinbase",
  "rainbow",
];

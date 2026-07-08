// Mock token + network metadata. Used by demo scenes to render realistic
// payment options without any real wallet integration.

export type TokenSymbol =
  | "USDC"
  | "USDT"
  | "PYUSD"
  | "USDG"
  | "USDCx"
  | "DAI"
  | "EURC";

export type Network =
  | "Base"
  | "Ethereum"
  | "Polygon"
  | "Solana"
  | "Tron"
  | "MOVE"
  | "Arbitrum"
  | "BNB";

export type TokenStyle = {
  // Real logo path (preferred) — falls back to the styled letter circle if absent.
  logo?: string;
  bg: string;
  letter: string;
  italic?: boolean;
};

export const TOKEN_STYLES: Record<string, TokenStyle> = {
  USDC: { logo: "/usdc-logo.svg", bg: "#2775CA", letter: "$" },
  USDT: { logo: "/usdt-logo.svg", bg: "#26A17B", letter: "₮" },
  USDCx: { bg: "#0A0B0E", letter: "M" },
  PYUSD: { bg: "#0A0B0E", letter: "𝓟", italic: true },
  USDG: { bg: "#1FB57A", letter: "G" },
  BUSD: { bg: "#F0B90B", letter: "B" },
  DAI: { bg: "#F4B731", letter: "◈" },
  EURC: { bg: "#2775CA", letter: "€" },
  JPYC: { bg: "#0A2540", letter: "¥" },
};

// Networks each token can settle on for the deposit flow demo.
export const TOKEN_NETWORKS: Record<TokenSymbol, Network[]> = {
  USDC: ["Base", "Ethereum", "Polygon", "Solana"],
  USDT: ["Ethereum", "Tron", "Polygon"],
  PYUSD: ["Solana", "Ethereum"],
  USDG: ["Ethereum"],
  USDCx: ["MOVE"],
  DAI: ["Ethereum", "Polygon"],
  EURC: ["Ethereum", "Base"],
};

// Realistic-looking but fake. Generated lazily so they don't cache as static.
export function fakeAddress(network: Network): string {
  switch (network) {
    case "Solana":
      return "7xKy2Ra4nW8mPbVfJ3zHcQpL5dXyGtRtVwMqF8nMzKj";
    case "Tron":
      return "TKzxR9PpQv4mNL2hYuW8cJsBfA3dEgF7xVrK";
    case "MOVE":
      return "0x4a1b2c4df6e0d8f3b9a7c1e4f9d8e0a1b2c3d4e5";
    default:
      return "0x71C7656EC7ab88b098defB751B7401B5f6d8976F";
  }
}

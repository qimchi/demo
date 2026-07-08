// PopX-specific subsets of tokens + networks. Keeps the global data layer
// untouched while letting the PopX checkout offer a focused set:
// USDC / USDT / USDCx on Movement / Base / Polygon (USDCx is Movement-only).

import type { Network } from "@/data/tokens";

export const POPX_TOKENS = ["USDC", "USDT", "USDCx"] as const;
export type PopxToken = (typeof POPX_TOKENS)[number];

export const POPX_TOKEN_NETWORKS: Record<PopxToken, Network[]> = {
  USDC: ["MOVE", "Base", "Polygon"],
  USDT: ["MOVE", "Base", "Polygon"],
  USDCx: ["MOVE"],
};

// Truncate a long address into the standard 0x12…89ab format.
export function shortenAddress(address: string, head = 4, tail = 4): string {
  if (address.length <= head + tail + 1) return address;
  return `${address.slice(0, head)}…${address.slice(-tail)}`;
}

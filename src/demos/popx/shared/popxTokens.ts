// PopX-specific subsets of tokens + networks. Keeps the global data layer
// untouched while letting the PopX checkout offer a focused set. USDT is the
// house stablecoin (settles on Movement); USDC is offered as the alt rail.

import type { Network } from "@/data/tokens";

export const POPX_TOKENS = ["USDT", "USDC"] as const;
export type PopxToken = (typeof POPX_TOKENS)[number];

export const POPX_TOKEN_NETWORKS: Record<PopxToken, Network[]> = {
  USDT: ["MOVE", "Base", "Polygon"],
  USDC: ["MOVE", "Base", "Polygon"],
};

// Truncate a long address into the standard 0x12…89ab format.
export function shortenAddress(address: string, head = 4, tail = 4): string {
  if (address.length <= head + tail + 1) return address;
  return `${address.slice(0, head)}…${address.slice(-tail)}`;
}

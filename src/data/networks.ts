import type { Network } from "./tokens";

export type NetworkMeta = {
  id: Network;
  label: string;
  // Real logo from /public/networks. PNG sizing is fine — rendered small.
  logo: string;
  // Confirmation feel — drives the deposit demo's progress bar.
  approxConfirmSeconds: number;
};

export const NETWORKS: Record<Network, NetworkMeta> = {
  Base: { id: "Base", label: "Base", logo: "/networks/base.png", approxConfirmSeconds: 2 },
  Ethereum: { id: "Ethereum", label: "Ethereum", logo: "/networks/ethereum.png", approxConfirmSeconds: 12 },
  Polygon: { id: "Polygon", label: "Polygon", logo: "/networks/polygon.png", approxConfirmSeconds: 4 },
  Solana: { id: "Solana", label: "Solana", logo: "/networks/solana.png", approxConfirmSeconds: 1 },
  Tron: { id: "Tron", label: "Tron", logo: "/networks/bnb.png", approxConfirmSeconds: 3 },
  MOVE: { id: "MOVE", label: "Movement", logo: "/networks/move.png", approxConfirmSeconds: 1 },
  Arbitrum: { id: "Arbitrum", label: "Arbitrum", logo: "/networks/arbitrum.png", approxConfirmSeconds: 2 },
  BNB: { id: "BNB", label: "BNB Chain", logo: "/networks/bnb.png", approxConfirmSeconds: 3 },
};

export function networkLabel(n: Network): string {
  return NETWORKS[n]?.label ?? n;
}

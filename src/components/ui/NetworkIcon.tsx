/* eslint-disable @next/next/no-img-element */
import { NETWORKS } from "@/data/networks";
import type { Network } from "@/data/tokens";

export function NetworkIcon({
  network,
  size = 16,
}: {
  network: Network;
  size?: number;
}) {
  const meta = NETWORKS[network];
  if (!meta) {
    return (
      <span
        aria-hidden
        className="rounded-full bg-gray-300 inline-block flex-shrink-0"
        style={{
          width: size,
          height: size,
          boxShadow: "inset 0 0 0 1px rgba(16,24,40,0.08)",
        }}
      />
    );
  }
  return (
    <img
      src={meta.logo}
      alt=""
      aria-hidden
      width={size}
      height={size}
      className="rounded-full flex-shrink-0 block object-contain bg-white"
      style={{
        width: size,
        height: size,
        boxShadow: "inset 0 0 0 1px rgba(16,24,40,0.08)",
      }}
    />
  );
}

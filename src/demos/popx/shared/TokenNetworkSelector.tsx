"use client";

import { useEffect } from "react";
import { TokenIcon } from "@/components/ui/TokenIcon";
import { NetworkIcon } from "@/components/ui/NetworkIcon";
import { networkLabel } from "@/data/networks";
import type { Network } from "@/data/tokens";
import { D } from "@/lib/tokens";
import {
  POPX_TOKENS,
  POPX_TOKEN_NETWORKS,
  type PopxToken,
} from "./popxTokens";

export function TokenNetworkSelector({
  token,
  network,
  onTokenChange,
  onNetworkChange,
  size = "md",
}: {
  token: PopxToken;
  network: Network;
  onTokenChange: (t: PopxToken) => void;
  onNetworkChange: (n: Network) => void;
  size?: "sm" | "md";
}) {
  const networks = POPX_TOKEN_NETWORKS[token];

  // Coerce to a valid network when the token changes.
  useEffect(() => {
    if (!networks.includes(network)) onNetworkChange(networks[0]);
  }, [networks, network, onNetworkChange]);

  return (
    <div className="flex flex-col gap-3.5">
      <Field label="Token">
        <div className="flex flex-wrap gap-1.5">
          {POPX_TOKENS.map((t) => (
            <Chip
              key={t}
              active={token === t}
              onClick={() => onTokenChange(t)}
              size={size}
              icon={<TokenIcon symbol={t} size={size === "sm" ? 14 : 16} />}
              label={t}
            />
          ))}
        </div>
      </Field>

      <Field label="Network">
        <div className="flex flex-wrap gap-1.5">
          {networks.map((n) => (
            <Chip
              key={n}
              active={network === n}
              onClick={() => onNetworkChange(n)}
              size={size}
              icon={<NetworkIcon network={n} size={size === "sm" ? 14 : 16} />}
              label={networkLabel(n)}
            />
          ))}
        </div>
      </Field>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label
        className="font-mono text-[10px] uppercase tracking-[0.16em] mb-1.5 block"
        style={{ color: D.faint }}
      >
        {label}
      </label>
      {children}
    </div>
  );
}

function Chip({
  active,
  onClick,
  icon,
  label,
  size,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  size: "sm" | "md";
}) {
  const padding = size === "sm" ? "px-2 py-1" : "px-2.5 py-1.5";
  const text = size === "sm" ? "text-[11px]" : "text-[12px]";
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 ${padding} rounded-lg ${text} font-medium transition-colors`}
      style={
        active
          ? { background: D.surface2, color: D.text, border: `1px solid ${D.lineActive}` }
          : { background: D.bg, color: D.dim, border: `1px solid ${D.line}` }
      }
    >
      {icon}
      {label}
    </button>
  );
}

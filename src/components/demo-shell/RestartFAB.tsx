"use client";

import { RestartIcon } from "@/components/icons";
import { D, SIGNAL } from "@/lib/tokens";

// Floating bottom-right pip that resets the active scene by bumping its key.
// Page components own runId and pass `onRestart` here.
export function RestartFAB({ onRestart, label = "Restart demo" }: { onRestart: () => void; label?: string }) {
  return (
    <button
      onClick={onRestart}
      className="absolute bottom-5 right-5 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-[11px] transition-all duration-150 hover:-translate-y-0.5"
      style={{
        background: D.raised,
        border: `1px solid ${D.lineHi}`,
        color: D.dim,
        boxShadow: "0 16px 40px -16px rgba(0,0,0,0.7)",
      }}
      aria-label={label}
    >
      <span style={{ color: SIGNAL.base, display: "inline-flex" }}>
        <RestartIcon size={12} />
      </span>
      {label}
    </button>
  );
}

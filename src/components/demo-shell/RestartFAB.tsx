"use client";

import { RestartIcon } from "@/components/icons";
import { SHADOW } from "@/lib/tokens";

// Floating bottom-right pip that resets the active scene by bumping its key.
// Page components own runId and pass `onRestart` here.
export function RestartFAB({ onRestart, label = "Restart demo" }: { onRestart: () => void; label?: string }) {
  return (
    <button
      onClick={onRestart}
      className="absolute bottom-4 right-4 z-20 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white border border-gray-200 text-[11px] font-medium text-gray-700 hover:bg-gray-50 transition-colors"
      style={{ boxShadow: SHADOW.popover }}
      aria-label={label}
    >
      <RestartIcon size={12} />
      {label}
    </button>
  );
}

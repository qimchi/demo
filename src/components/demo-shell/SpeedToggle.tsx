"use client";

import { useDemoContext } from "@/context/DemoContext";

export function SpeedToggle({
  direction = "horizontal",
}: {
  /** "vertical" stacks the two pills — used in the slim sidebar where
   * horizontal Normal/Fast won't fit. */
  direction?: "horizontal" | "vertical";
}) {
  const { speed, setSpeed } = useDemoContext();
  const wrapperCls =
    direction === "vertical"
      ? "flex flex-col p-0.5 bg-gray-100 rounded-2xl border border-gray-200 text-[10px] font-medium gap-0.5"
      : "flex items-center p-0.5 bg-gray-100 rounded-full border border-gray-200 text-[11px] font-medium";

  const pillBase =
    direction === "vertical"
      ? "px-2 py-0.5 rounded-xl transition-colors text-center"
      : "px-2.5 py-0.5 rounded-full transition-colors";

  return (
    <div className={wrapperCls} role="group" aria-label="Demo speed">
      <button
        type="button"
        onClick={() => setSpeed("normal")}
        aria-pressed={speed === "normal"}
        className={`${pillBase} ${
          speed === "normal"
            ? "bg-white text-gray-900 border border-gray-200/50"
            : "text-gray-500"
        }`}
      >
        Normal
      </button>
      <button
        type="button"
        onClick={() => setSpeed("fast")}
        aria-pressed={speed === "fast"}
        className={`${pillBase} ${
          speed === "fast"
            ? "bg-white text-gray-900 border border-gray-200/50"
            : "text-gray-500"
        }`}
      >
        Fast
      </button>
    </div>
  );
}

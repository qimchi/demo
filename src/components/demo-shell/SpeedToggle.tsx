"use client";

import { useDemoContext } from "@/context/DemoContext";
import { D, SIGNAL } from "@/lib/tokens";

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
      ? "flex flex-col p-0.5 rounded-2xl border text-[10px] font-medium gap-0.5"
      : "flex items-center p-0.5 rounded-full border text-[11px] font-medium";

  const pillBase =
    direction === "vertical"
      ? "px-2 py-0.5 rounded-xl transition-all duration-150 text-center"
      : "px-2.5 py-0.5 rounded-full transition-all duration-150";

  const activeStyle = {
    background: D.raisedHi,
    border: `1px solid ${SIGNAL.ring}`,
    color: SIGNAL.base,
  } as const;
  const idleStyle = {
    background: "transparent",
    border: "1px solid transparent",
    color: D.faint,
  } as const;

  return (
    <div
      className={wrapperCls}
      role="group"
      aria-label="Demo speed"
      style={{ background: D.bg, borderColor: D.line }}
    >
      <button
        type="button"
        onClick={() => setSpeed("normal")}
        aria-pressed={speed === "normal"}
        className={`${pillBase} ${speed === "normal" ? "font-semibold" : "font-medium"}`}
        style={speed === "normal" ? activeStyle : idleStyle}
      >
        Normal
      </button>
      <button
        type="button"
        onClick={() => setSpeed("fast")}
        aria-pressed={speed === "fast"}
        className={`${pillBase} ${speed === "fast" ? "font-semibold" : "font-medium"}`}
        style={speed === "fast" ? activeStyle : idleStyle}
      >
        Fast
      </button>
    </div>
  );
}

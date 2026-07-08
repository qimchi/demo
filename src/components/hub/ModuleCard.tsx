"use client";

import Link from "next/link";
import { useState } from "react";
import { D, TILE } from "@/lib/tokens";
import { ArrowRightIcon } from "@/components/icons";
import type { ModuleMeta, ModuleId } from "@/demos/registry";

// Vibrant app-icon tile per module identity (Lightspark-style).
const TILE_BY_ID: Record<ModuleId, string> = {
  dashboard: TILE.blue,
  "tap-to-settle": TILE.emerald,
  popx: TILE.amber,
  "popx-pos": TILE.rose,
  deposits: TILE.cyan,
  "live-deposit": TILE.violet,
  acceptance: TILE.lime,
  widgets: TILE.slate,
};

export function ModuleCard({ module: m, index }: { module: ModuleMeta; index: number }) {
  const Icon = m.icon;
  const [hover, setHover] = useState(false);
  const tile = TILE_BY_ID[m.id];

  return (
    <Link
      href={m.path}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="sy-rise group relative flex flex-col gap-5 p-5 transition-colors duration-200 outline-none"
      style={{
        background: hover ? D.surface2 : D.bg,
        animationDelay: `${index * 55}ms`,
      }}
    >
      <div className="flex items-start justify-between">
        <span
          className="w-11 h-11 rounded-[13px] flex items-center justify-center text-white flex-shrink-0"
          style={{
            background: tile,
            boxShadow:
              "inset 0 1px 0 rgba(255,255,255,0.25), 0 6px 16px -6px rgba(0,0,0,0.6)",
          }}
        >
          <Icon size={21} />
        </span>
        <span
          className="font-mono text-[10px] tracking-wide uppercase px-1.5 py-0.5 rounded"
          style={{
            color: m.status === "interactive" ? "#3EE38B" : D.faint,
            background:
              m.status === "interactive" ? "rgba(62,227,139,0.08)" : "transparent",
            border: `1px solid ${
              m.status === "interactive" ? "rgba(62,227,139,0.2)" : D.line
            }`,
          }}
        >
          {m.status === "interactive" ? "live" : "soon"}
        </span>
      </div>

      <div className="flex flex-col gap-1.5 flex-1">
        <h2
          className="text-[17px] font-semibold tracking-[-0.01em] leading-snug"
          style={{ color: D.text }}
        >
          {m.title}
        </h2>
        <p className="text-[13px] leading-relaxed" style={{ color: D.dim }}>
          {m.description}
        </p>
      </div>

      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px]" style={{ color: D.faint }}>
          {m.path}
        </span>
        <span
          className="w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200"
          style={{
            border: `1px solid ${hover ? "#3EE38B" : D.lineHi}`,
            background: hover ? "#3EE38B" : "transparent",
            color: hover ? "#062A16" : D.dim,
          }}
        >
          <ArrowRightIcon
            size={14}
            className="transition-transform group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </Link>
  );
}

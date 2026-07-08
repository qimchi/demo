"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MODULES, moduleByPath, type ModuleMeta, type ModuleId } from "@/demos/registry";
import { ArrowLeftIcon, StableyardMark } from "@/components/icons";
import { D, TILE } from "@/lib/tokens";
import { SpeedToggle } from "./SpeedToggle";

// Same vibrant tile per module as the hub — the active rail item lights up in
// its own identity colour (no ad-hoc green glow).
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

export function Sidebar() {
  const pathname = usePathname();
  const active = moduleByPath(pathname);

  return (
    <aside
      aria-label="Demo navigation"
      className="hidden md:flex flex-col h-full w-[92px] flex-shrink-0 py-3 px-2.5"
      style={{ background: D.surface, borderRight: `1px solid ${D.line}` }}
    >
      <Link
        href="/"
        className="group flex flex-col items-center gap-1.5 py-2 rounded-lg transition-colors"
      >
        <span
          className="w-9 h-9 rounded-[10px] flex items-center justify-center transition-colors"
          style={{ background: D.raised, border: `1px solid ${D.lineHi}`, color: D.dim }}
        >
          <ArrowLeftIcon size={16} />
        </span>
        <span
          className="text-[10.5px] font-medium leading-[13px] tracking-[-0.01em] transition-colors"
          style={{ color: D.faint }}
        >
          Hub
        </span>
      </Link>

      <div className="mt-3 mb-2.5 mx-3 h-px" style={{ background: D.line }} aria-hidden />

      <nav className="flex flex-col gap-1 flex-1 overflow-y-auto">
        {MODULES.map((m) => (
          <SidebarItem key={m.id} module={m} active={active?.id === m.id} />
        ))}
      </nav>

      <div
        className="pt-3 flex flex-col items-center gap-2.5 px-1"
        style={{ borderTop: `1px solid ${D.line}` }}
      >
        <span className="font-mono text-[9px] uppercase tracking-[0.16em]" style={{ color: D.faint }}>
          Speed
        </span>
        <SpeedToggle direction="vertical" />
        <div className="flex items-center gap-1.5 pt-1" aria-hidden>
          <StableyardMark size={15} />
          <div className="flex flex-col leading-none">
            <span className="font-mono text-[9px] font-semibold leading-[11px]" style={{ color: D.dim }}>
              stableyard
            </span>
            <span className="font-mono text-[8px] leading-[10px]" style={{ color: D.ghost }}>
              v0.2
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}

function SidebarItem({ module: m, active }: { module: ModuleMeta; active: boolean }) {
  const Icon = m.icon;
  const tile = TILE_BY_ID[m.id];
  return (
    <Link
      href={m.path}
      title={m.title}
      aria-current={active ? "page" : undefined}
      className="group relative w-full flex flex-col items-center gap-1 py-2.5 rounded-xl transition-all"
      style={{
        background: active ? D.raised : "transparent",
        border: `1px solid ${active ? D.lineHi : "transparent"}`,
      }}
    >
      <span
        className="w-9 h-9 rounded-[11px] flex items-center justify-center transition-all"
        style={
          active
            ? {
                background: tile,
                color: "#fff",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.25), 0 4px 12px -4px rgba(0,0,0,0.4)",
              }
            : { background: "transparent", color: D.faint }
        }
      >
        <Icon size={19} />
      </span>
      <span
        className="text-[10.5px] leading-[13px] tracking-[-0.01em] transition-colors text-center px-1"
        style={{ color: active ? D.text : D.faint, fontWeight: active ? 600 : 500 }}
      >
        {m.label}
      </span>
    </Link>
  );
}

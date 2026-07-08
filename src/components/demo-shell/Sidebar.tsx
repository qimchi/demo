"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MODULES, moduleByPath, type ModuleMeta } from "@/demos/registry";
import {
  ArrowLeftIcon,
  HubIcon,
  StableyardMark,
} from "@/components/icons";
import { BRAND, SHADOW } from "@/lib/tokens";
import { SpeedToggle } from "./SpeedToggle";

export function Sidebar() {
  const pathname = usePathname();
  const active = moduleByPath(pathname);

  return (
    <aside
      aria-label="Demo navigation"
      className="hidden md:flex flex-col h-full w-[88px] flex-shrink-0 border-r border-gray-200 py-3 px-2"
      style={{ background: "#FAFAFB" }}
    >
      <Link
        href="/"
        className="group relative flex flex-col items-center gap-1 py-2 rounded-lg hover:bg-white/70 transition-colors"
      >
        <span
          className="w-8 h-8 rounded-md flex items-center justify-center text-gray-600 group-hover:text-gray-900 transition-colors"
          style={{ background: "#fff", border: "1px solid #E5E7EB", boxShadow: SHADOW.subtle }}
        >
          <ArrowLeftIcon size={14} />
        </span>
        <span className="text-[10px] font-medium leading-tight text-gray-500 group-hover:text-gray-900">
          Hub
        </span>
      </Link>

      <div className="mt-2 mb-2 mx-3 h-px bg-gray-200/80" aria-hidden />

      <nav className="flex flex-col gap-1 flex-1">
        {MODULES.map((m) => (
          <SidebarItem
            key={m.id}
            module={m}
            active={active?.id === m.id}
          />
        ))}
      </nav>

      <div className="pt-3 border-t border-gray-200/80 flex flex-col items-center gap-2.5 px-1">
        <span className="text-[9px] uppercase tracking-wider font-semibold text-gray-400">
          Speed
        </span>
        <SpeedToggle direction="vertical" />
        <div className="flex flex-col items-center gap-0.5 text-[9px] text-gray-400 pt-1" aria-hidden>
          <StableyardMark size={14} />
          <span className="font-mono">v0.1</span>
        </div>
      </div>
    </aside>
  );
}

function SidebarItem({
  module: m,
  active,
}: {
  module: ModuleMeta;
  active: boolean;
}) {
  const Icon = m.icon;
  return (
    <Link
      href={m.path}
      title={m.title}
      aria-current={active ? "page" : undefined}
      className="group relative w-full flex flex-col items-center gap-1 py-2 rounded-lg transition-colors"
      style={
        active
          ? {
              background: "#fff",
              border: "1px solid #E5E7EB",
              boxShadow: SHADOW.subtle,
            }
          : { background: "transparent", border: "1px solid transparent" }
      }
    >
      <span
        className="w-8 h-8 rounded-md flex items-center justify-center transition-colors"
        style={{
          background: active ? BRAND.blueLight : "transparent",
          color: active ? BRAND.blue : "#6B7280",
        }}
      >
        <Icon size={18} />
      </span>
      <span
        className="text-[10px] font-medium leading-tight"
        style={{ color: active ? "#111827" : "#6B7280" }}
      >
        {m.label}
      </span>
      {m.status === "preview" && (
        <span
          aria-hidden
          className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full"
          style={{ background: "#D1D5DB" }}
        />
      )}
    </Link>
  );
}

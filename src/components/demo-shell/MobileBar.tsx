"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MODULES, moduleByPath } from "@/demos/registry";
import {
  ArrowLeftIcon,
  ChevronDownIcon,
  CloseIcon,
  StableyardMark,
} from "@/components/icons";
import { D, SIGNAL } from "@/lib/tokens";
import { SpeedToggle } from "./SpeedToggle";

// Compact top bar shown only on mobile (the desktop sidebar handles nav).
export function MobileBar() {
  const pathname = usePathname();
  const active = moduleByPath(pathname);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  if (!active) return null;
  const ActiveIcon = active.icon;

  return (
    <header
      className="md:hidden h-12 flex items-center justify-between px-3 shrink-0"
      style={{ background: D.surface, borderBottom: `1px solid ${D.line}` }}
    >
      <Link
        href="/"
        aria-label="Back to hub"
        className="w-9 h-9 rounded-lg flex items-center justify-center transition-colors"
        style={{ color: D.dim }}
      >
        <ArrowLeftIcon size={16} />
      </Link>

      <div className="flex items-center gap-1.5">
        <StableyardMark size={16} />
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-[12.5px] font-semibold"
          style={{ color: D.text, background: D.raised, border: `1px solid ${D.line}` }}
        >
          <span
            className="w-[18px] h-[18px] rounded-md flex items-center justify-center"
            style={{ background: SIGNAL.soft, color: SIGNAL.base }}
          >
            <ActiveIcon size={11} />
          </span>
          {active.label}
          <ChevronDownIcon size={11} style={{ color: D.faint }} />
        </button>
      </div>

      <SpeedToggle />

      {open && (
        <>
          <button
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-30"
            style={{ background: "rgba(0,0,0,0.5)" }}
          />
          <div
            className="absolute left-3 right-3 top-[52px] z-40 rounded-xl py-2"
            style={{ background: D.surface2, border: `1px solid ${D.lineHi}`, boxShadow: "0 24px 50px -20px rgba(0,0,0,0.8)" }}
          >
            <div className="flex items-center justify-between px-3 pb-2" style={{ borderBottom: `1px solid ${D.line}` }}>
              <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: D.faint }}>
                Demos
              </span>
              <button aria-label="Close" onClick={() => setOpen(false)} className="p-0.5" style={{ color: D.faint }}>
                <CloseIcon size={14} />
              </button>
            </div>
            <ul className="py-1">
              {MODULES.map((m) => {
                const Icon = m.icon;
                const isActive = m.id === active.id;
                return (
                  <li key={m.id}>
                    <Link
                      href={m.path}
                      className="relative w-full flex items-center gap-3 px-3 py-2 text-left text-[13px] transition-colors"
                      style={{ color: isActive ? D.text : D.dim, background: isActive ? D.raised : "transparent", fontWeight: isActive ? 600 : 400 }}
                    >
                      {isActive && (
                        <span
                          aria-hidden
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] h-6 rounded-full"
                          style={{ background: SIGNAL.base }}
                        />
                      )}
                      <span
                        className="w-7 h-7 rounded-md flex items-center justify-center"
                        style={{
                          background: isActive ? SIGNAL.soft : D.raised,
                          color: isActive ? SIGNAL.base : D.faint,
                        }}
                      >
                        <Icon size={15} />
                      </span>
                      <span className="flex-1 min-w-0 truncate">{m.title}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </>
      )}
    </header>
  );
}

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
import { BRAND, SHADOW } from "@/lib/tokens";
import { SpeedToggle } from "./SpeedToggle";

// Compact top bar shown only on mobile (the desktop sidebar handles
// nav otherwise). Holds: Back-to-hub link · current-module dropdown ·
// Speed toggle.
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

  // Close the menu after route change.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  if (!active) return null;
  const ActiveIcon = active.icon;

  return (
    <header className="md:hidden h-12 border-b border-gray-200 bg-white flex items-center justify-between px-3 shrink-0">
      <Link
        href="/"
        aria-label="Back to hub"
        className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-600 hover:bg-gray-100"
      >
        <ArrowLeftIcon size={16} />
      </Link>

      <div className="flex items-center gap-1.5">
        <StableyardMark size={16} />
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[12px] font-semibold text-gray-900"
        >
          <span
            className="w-4 h-4 rounded-sm flex items-center justify-center"
            style={{ background: BRAND.blueLight, color: BRAND.blue }}
          >
            <ActiveIcon size={11} />
          </span>
          {active.label}
          <ChevronDownIcon size={11} className="text-gray-400" />
        </button>
      </div>

      <SpeedToggle />

      {open && (
        <>
          <button
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-30 bg-black/15"
          />
          <div
            className="absolute left-3 right-3 top-[52px] z-40 bg-white border border-gray-200 rounded-xl py-2"
            style={{ boxShadow: SHADOW.popover }}
          >
            <div className="flex items-center justify-between px-3 pb-2 border-b border-gray-100">
              <span className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider">
                Demos
              </span>
              <button
                aria-label="Close"
                onClick={() => setOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-0.5"
              >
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
                      className={`w-full flex items-center gap-3 px-3 py-2 text-left text-[13px] transition-colors ${
                        isActive
                          ? "bg-gray-50 text-gray-900 font-semibold"
                          : "text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      <span
                        className="w-7 h-7 rounded-md flex items-center justify-center"
                        style={{
                          background: isActive ? BRAND.blueLight : "#F3F4F6",
                          color: isActive ? BRAND.blue : "#6B7280",
                        }}
                      >
                        <Icon size={15} />
                      </span>
                      <span className="flex-1 min-w-0 truncate">{m.title}</span>
                      {m.status === "preview" && (
                        <span className="text-[9px] uppercase tracking-wider text-gray-400">
                          Preview
                        </span>
                      )}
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

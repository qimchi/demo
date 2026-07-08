"use client";

import { POPX } from "@/lib/tokens";
import { ChevronDownIcon } from "@/components/icons";
import { PopXLogo } from "./PopXBrand";

// PopX site header — mirrors the real PopX storefront chrome:
// black wordmark, slim center nav, dark "Lucky Pop"/"My Account" pills,
// olive bag + wallet pips on the right. A thin yellow accent strip caps
// the very top of the page.
export function PopXHeader() {
  return (
    <>
      <div
        aria-hidden
        className="h-1 w-full"
        style={{ background: POPX.yellow }}
      />
      <header className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-[1280px] h-16 flex items-center justify-between gap-6 px-6">
          <PopXLogo size={26} />

          <nav className="hidden md:flex items-center gap-7 text-[13px] font-semibold text-gray-700">
            <a className="hover:text-black">About POPX</a>
            <a className="inline-flex items-center gap-1 hover:text-black">
              Series <ChevronDownIcon size={11} className="text-gray-500" />
            </a>
            <a className="inline-flex items-center gap-1 hover:text-black">
              Stores <ChevronDownIcon size={11} className="text-gray-500" />
            </a>
            <a className="hover:text-black">Marketplace</a>
            <a className="hover:text-black">FAQ</a>
          </nav>

          <div className="flex items-center gap-2">
            <DarkPill icon={<MascotIcon />} label="Lucky Pop" />
            <DarkPill icon={<SmileyIcon />} label="My Account" />
            <CircleIcon>
              <BagIcon />
            </CircleIcon>
            <CircleIcon>
              <WalletIcon />
            </CircleIcon>
          </div>
        </div>
      </header>
    </>
  );
}

function DarkPill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <button
      type="button"
      className="hidden lg:inline-flex items-center gap-2 pl-1 pr-4 h-9 rounded-full text-white text-[13px] font-semibold"
      style={{ background: POPX.pillDark }}
    >
      <span
        aria-hidden
        className="w-7 h-7 rounded-full flex items-center justify-center bg-white/12"
        style={{ background: "rgba(255,255,255,0.10)" }}
      >
        {icon}
      </span>
      {label}
    </button>
  );
}

function CircleIcon({ children }: { children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-hidden
      className="w-9 h-9 rounded-full flex items-center justify-center text-white"
      style={{ background: POPX.olive }}
    >
      {children}
    </button>
  );
}

function MascotIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="7" fill="#FAEB36" />
      <circle cx="6" cy="7" r="0.9" fill="#0A0A0A" />
      <circle cx="10" cy="7" r="0.9" fill="#0A0A0A" />
      <path d="M6 10.5 Q8 12 10 10.5" stroke="#0A0A0A" strokeWidth="1" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function SmileyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="7" fill="#7FA8FF" />
      <circle cx="6" cy="7" r="0.9" fill="#0A0A0A" />
      <circle cx="10" cy="7" r="0.9" fill="#0A0A0A" />
      <path d="M5.5 10 Q8 11.5 10.5 10" stroke="#0A0A0A" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 5.5h9l-0.5 8.5h-8L3.5 5.5z" />
      <path d="M5.5 5.5V4a2.5 2.5 0 015 0v1.5" />
    </svg>
  );
}

function WalletIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2.5" y="4" width="11" height="9" rx="1.5" />
      <path d="M11 8h2.5" />
    </svg>
  );
}

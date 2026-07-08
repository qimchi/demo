"use client";

import { DemoProvider } from "@/context/DemoContext";
import { Sidebar } from "./Sidebar";
import { MobileBar } from "./MobileBar";

// Shared chrome for every /<module> page. Mounted by the
// app/(modules)/layout.tsx route group so it persists across
// in-suite navigation but is absent from the hub.
export function ModuleShell({ children }: { children: React.ReactNode }) {
  return (
    <DemoProvider>
      <div className="h-dvh w-screen flex flex-col bg-[#FAFAF7] text-[#ECEDEF] antialiased overflow-hidden">
        <MobileBar />
        <div className="flex-1 flex min-h-0">
          <Sidebar />
          <main className="flex-1 min-w-0 min-h-0 relative overflow-hidden bg-[#FAFAF7]">
            {children}
          </main>
        </div>
      </div>
    </DemoProvider>
  );
}

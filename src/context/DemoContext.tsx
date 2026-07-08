"use client";

import { createContext, useContext, useMemo, useState } from "react";
import type { Speed } from "@/utils/timing";

type DemoContextValue = {
  speed: Speed;
  setSpeed: (s: Speed) => void;
};

const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [speed, setSpeed] = useState<Speed>("normal");
  const value = useMemo(() => ({ speed, setSpeed }), [speed]);
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemoContext() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemoContext must be used inside <DemoProvider>");
  return ctx;
}

export function useSpeed() {
  return useDemoContext().speed;
}

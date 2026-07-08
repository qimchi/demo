"use client";

import { useState } from "react";
import WidgetsScene from "@/demos/widgets/WidgetsScene";
import { RestartFAB } from "@/components/demo-shell/RestartFAB";

export default function WidgetsPage() {
  const [runId, setRunId] = useState(0);
  return (
    <>
      <WidgetsScene key={runId} />
      <RestartFAB onRestart={() => setRunId((r) => r + 1)} />
    </>
  );
}

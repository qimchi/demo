"use client";

import { useState } from "react";
import PosPage from "@/demos/popx/pos/PosPage";
import { RestartFAB } from "@/components/demo-shell/RestartFAB";

export default function PopXPosPage() {
  const [runId, setRunId] = useState(0);
  return (
    <>
      <PosPage key={runId} />
      <RestartFAB onRestart={() => setRunId((r) => r + 1)} label="Restart POS" />
    </>
  );
}

"use client";

import { useState } from "react";
import DepositsScene from "@/demos/deposits/DepositsScene";
import { RestartFAB } from "@/components/demo-shell/RestartFAB";

export default function DepositsPage() {
  const [runId, setRunId] = useState(0);
  return (
    <>
      <DepositsScene key={runId} />
      <RestartFAB onRestart={() => setRunId((r) => r + 1)} />
    </>
  );
}

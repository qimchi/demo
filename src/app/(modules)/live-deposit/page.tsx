"use client";

import { useState } from "react";
import LiveDepositScene from "@/demos/live-deposit/LiveDepositScene";
import { RestartFAB } from "@/components/demo-shell/RestartFAB";

export default function LiveDepositPage() {
  const [runId, setRunId] = useState(0);
  return (
    <>
      <LiveDepositScene key={runId} />
      <RestartFAB onRestart={() => setRunId((r) => r + 1)} />
    </>
  );
}

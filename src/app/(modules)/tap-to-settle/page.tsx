"use client";

import { useState } from "react";
import TapToSettleScene from "@/demos/tap-to-settle/TapToSettleScene";
import { RestartFAB } from "@/components/demo-shell/RestartFAB";

export default function TapToSettlePage() {
  const [runId, setRunId] = useState(0);
  return (
    <>
      <TapToSettleScene key={runId} />
      <RestartFAB onRestart={() => setRunId((r) => r + 1)} label="Replay" />
    </>
  );
}

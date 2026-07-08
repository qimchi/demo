"use client";

import { useState } from "react";
import StorePage from "@/demos/popx/store/StorePage";
import { RestartFAB } from "@/components/demo-shell/RestartFAB";

export default function PopXPage() {
  const [runId, setRunId] = useState(0);
  return (
    <>
      <StorePage key={runId} />
      <RestartFAB onRestart={() => setRunId((r) => r + 1)} label="Restart store" />
    </>
  );
}

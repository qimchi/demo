"use client";

import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/icons";

// One animated line of the snippet. The value `step` is the global active step
// — when it's >= this line's `revealAt`, the line is visible.
type Line = { code: string; comment?: boolean };

type Block = {
  id: BlockId;
  // Lines that belong to this block — revealed together.
  lines: Line[];
};

export type BlockId = "register" | "vault" | "quote";

const BLOCKS: Block[] = [
  {
    id: "register",
    lines: [
      { code: "// 1 · Create a Money Account", comment: true },
      { code: "const accountRes = await fetch(`${BASE_URL}/sdk/v1/register`, {" },
      { code: "  method: 'POST'," },
      { code: "  headers: { 'x-sdk-key': API_KEY }," },
      { code: "  body: JSON.stringify({" },
      { code: "    username: 'acme-corp'," },
      { code: "    addresses: [{ address: '0x…', chainType: 'evm' }]" },
      { code: "  })" },
      { code: "});" },
      { code: "const account = await accountRes.json();" },
    ],
  },
  {
    id: "vault",
    lines: [
      { code: "" },
      { code: "// 2 · Spin up a vault for that account", comment: true },
      { code: "const vaultRes = await fetch(`${BASE_URL}/sdk/v1/create-vault`, {" },
      { code: "  method: 'POST'," },
      { code: "  headers: { 'x-sdk-key': API_KEY }," },
      { code: "  body: JSON.stringify({ userId: account.data.userId })" },
      { code: "});" },
      { code: "const vault = await vaultRes.json();" },
    ],
  },
  {
    id: "quote",
    lines: [
      { code: "" },
      { code: "// 3 · Quote the payment — widget renders on response", comment: true },
      { code: "const quoteRes = await fetch(`${BASE_URL}/sdk/v1/quote`, {" },
      { code: "  method: 'POST'," },
      { code: "  headers: { 'x-sdk-key': API_KEY }," },
      { code: "  body: JSON.stringify({" },
      { code: "    userId: account.data.userId," },
      { code: "    amount: '34.53'," },
      { code: "    destinationPaymentAddress: 'acme@stableyard'" },
      { code: "  })" },
      { code: "});" },
      { code: "stableyard.mountWidget(await quoteRes.json());" },
    ],
  },
];

const HEADER = [
  "const API_KEY = 'sky_live_•••••';",
  "const BASE_URL = 'https://api.stableyard.fi';",
  "",
];

export type StepName = "idle" | "register" | "vault" | "quote" | "ready" | "paying" | "settled";

const STEP_ORDER: BlockId[] = ["register", "vault", "quote"];

export function CodePanel({ step }: { step: StepName }) {
  // For each block, decide visibility & status.
  const status = (id: BlockId): "hidden" | "active" | "done" => {
    if (step === "idle") return "hidden";
    if (id === step) return "active";
    const stepIdx = STEP_ORDER.indexOf(step as BlockId);
    const myIdx = STEP_ORDER.indexOf(id);
    if (stepIdx === -1) return "done"; // ready/paying/settled — all blocks done
    return myIdx < stepIdx ? "done" : "hidden";
  };

  return (
    <div className="relative h-full bg-black rounded-tl-[12px] rounded-bl-[12px] overflow-hidden border border-white/5">
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
          <span className="ml-3 text-[11px] font-mono text-white/40">checkout.ts</span>
        </div>
        <CopyButton />
      </div>

      {/* Code body */}
      <div className="px-5 py-4 font-mono text-[12px] leading-[1.7] text-white/70 overflow-y-auto h-[calc(100%-46px)] tracking-tight">
        {HEADER.map((line, i) => (
          <CodeLine key={`h-${i}`} comment={line.startsWith("//")}>
            {line || " "}
          </CodeLine>
        ))}

        {BLOCKS.map((block) => {
          const s = status(block.id);
          if (s === "hidden") return null;
          return (
            <BlockGroup key={block.id} status={s} blockId={block.id}>
              {block.lines.map((line, i) => (
                <CodeLine key={i} comment={line.comment}>
                  {line.code || " "}
                </CodeLine>
              ))}
            </BlockGroup>
          );
        })}

        {/* Caret blinker after final line */}
        {(step === "ready" || step === "paying" || step === "settled") && (
          <div className="mt-2 text-white/40 flex items-center gap-2">
            <span>$</span>
            <span className="inline-block w-2 h-3.5 bg-white/40 animate-pulse" />
          </div>
        )}
      </div>

      {/* Bottom fade — matches the progressive-blur in the Figma. */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-24"
        style={{
          background:
            "linear-gradient(to top, rgba(0,0,0,1) 30%, rgba(0,0,0,0.6) 65%, rgba(0,0,0,0))",
        }}
      />
    </div>
  );
}

function BlockGroup({
  status,
  blockId,
  children,
}: {
  status: "active" | "done";
  blockId: BlockId;
  children: React.ReactNode;
}) {
  return (
    <div
      className="relative -mx-2 px-2 py-0.5 rounded-md transition-all duration-300"
      style={{
        background:
          status === "active"
            ? "rgba(73,219,200,0.06)"
            : "transparent",
        boxShadow:
          status === "active"
            ? "inset 2px 0 0 0 #49DBC8"
            : "inset 2px 0 0 0 rgba(73,219,200,0.25)",
      }}
    >
      {children}
      <span
        className="absolute right-2 top-1.5 inline-flex items-center gap-1.5 text-[10px] font-mono"
        style={{ color: status === "done" ? "#49DBC8" : "rgba(73,219,200,0.85)" }}
      >
        {status === "done" ? (
          <>
            <CheckIcon size={11} />
            <span>200 OK</span>
          </>
        ) : (
          <>
            <span className="relative flex h-2 w-2">
              <span
                className="absolute inline-flex h-full w-full rounded-full opacity-70 animate-ping"
                style={{ background: "#49DBC8" }}
              />
              <span
                className="relative inline-flex rounded-full h-2 w-2"
                style={{ background: "#49DBC8" }}
              />
            </span>
            <span>POST · {blockId}</span>
          </>
        )}
      </span>
    </div>
  );
}

function CodeLine({
  children,
  comment,
}: {
  children: React.ReactNode;
  comment?: boolean;
}) {
  return (
    <div
      className="whitespace-pre-wrap break-all"
      style={{ color: comment ? "rgba(255,255,255,0.35)" : undefined }}
    >
      {children}
    </div>
  );
}

function CopyButton() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1400);
    return () => window.clearTimeout(id);
  }, [copied]);
  return (
    <button
      onClick={() => setCopied(true)}
      className="inline-flex items-center gap-1.5 bg-white text-black/85 border border-[#e6e6e6] rounded-md px-2.5 py-1 text-[11px] font-medium hover:bg-gray-50 transition-colors"
    >
      {copied ? <CheckIcon size={11} /> : <CopyIcon size={11} />}
      {copied ? "Copied" : "Copy code"}
    </button>
  );
}

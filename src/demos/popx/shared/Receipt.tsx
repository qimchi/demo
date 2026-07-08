"use client";

import { useEffect, useState } from "react";
import { D, SIGNAL } from "@/lib/tokens";
import { CheckIcon } from "@/components/icons";
import { TokenIcon } from "@/components/ui/TokenIcon";
import { NetworkIcon } from "@/components/ui/NetworkIcon";
import { networkLabel } from "@/data/networks";
import type { Network } from "@/data/tokens";
import { PopXLogo } from "./PopXBrand";
import { formatCents, type Product } from "./products";
import { shortenAddress, type PopxToken } from "./popxTokens";

// Settled-payment receipt. Two visual variants:
// - "card"   : clean rounded card. Used inside the storefront modal.
// - "ticket" : printed-receipt feel (mono font, dashed borders). Used by the
//              POS demo to evoke an actual register ticket.
export function Receipt({
  variant = "card",
  storeName = "PopX",
  storeLocation,
  items,
  subtotalCents,
  taxCents = 0,
  totalCents,
  token,
  network,
  address,
  receiptNumber,
}: {
  variant?: "card" | "ticket";
  storeName?: string;
  storeLocation?: string;
  items: { product: Product; qty: number }[];
  subtotalCents: number;
  taxCents?: number;
  totalCents: number;
  token: PopxToken;
  network: Network;
  address: string;
  receiptNumber: string;
}) {
  if (variant === "ticket") {
    return (
      <TicketReceipt
        storeName={storeName}
        storeLocation={storeLocation}
        items={items}
        subtotalCents={subtotalCents}
        taxCents={taxCents}
        totalCents={totalCents}
        token={token}
        network={network}
        address={address}
        receiptNumber={receiptNumber}
      />
    );
  }
  return (
    <CardReceipt
      storeName={storeName}
      storeLocation={storeLocation}
      items={items}
      subtotalCents={subtotalCents}
      taxCents={taxCents}
      totalCents={totalCents}
      token={token}
      network={network}
      address={address}
      receiptNumber={receiptNumber}
    />
  );
}

type ReceiptInner = {
  storeName: string;
  storeLocation?: string;
  items: { product: Product; qty: number }[];
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
  token: PopxToken;
  network: Network;
  address: string;
  receiptNumber: string;
};

function CardReceipt(p: ReceiptInner) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col items-center gap-2 text-center">
        <span
          className="sy-pop w-12 h-12 rounded-full flex items-center justify-center"
          style={{ background: SIGNAL.base, color: SIGNAL.text, boxShadow: SIGNAL.glow }}
        >
          <CheckIcon size={22} />
        </span>
        <p className="text-[15px] font-semibold" style={{ color: D.text }}>Paid {formatCents(p.totalCents)}</p>
        <p className="text-[11px]" style={{ color: D.faint }}>
          Settled to {p.storeName} · {networkLabel(p.network)}
        </p>
      </div>

      <div
        className="rounded-lg overflow-hidden text-[12px]"
        style={{ background: D.bg, border: `1px solid ${D.line}` }}
      >
        <div
          className="px-3 py-2 flex items-center justify-between"
          style={{ background: D.surface2, borderBottom: `1px solid ${D.line}` }}
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: D.faint }}>
            Order summary
          </span>
          <span className="font-mono text-[10px]" style={{ color: D.faint }}>#{p.receiptNumber}</span>
        </div>
        {p.items.map(({ product, qty }) => (
          <div
            key={product.id}
            className="px-3 py-2 flex items-center justify-between"
            style={{ borderBottom: `1px solid ${D.line}` }}
          >
            <div className="flex items-baseline gap-2 min-w-0">
              <span className="tabular-nums" style={{ color: D.faint }}>{qty}×</span>
              <span className="truncate" style={{ color: D.text }}>{product.name}</span>
            </div>
            <span className="tabular-nums" style={{ color: D.dim }}>{formatCents(product.price * qty)}</span>
          </div>
        ))}
        <div className="px-3 py-2 flex justify-between" style={{ color: D.dim }}>
          <span>Subtotal</span>
          <span className="tabular-nums">{formatCents(p.subtotalCents)}</span>
        </div>
        <div className="px-3 pb-2 flex justify-between" style={{ color: D.dim }}>
          <span>Tax</span>
          <span className="tabular-nums">{formatCents(p.taxCents)}</span>
        </div>
        <div
          className="px-3 py-2 flex justify-between"
          style={{ borderTop: `1px solid ${D.line}`, background: D.surface2 }}
        >
          <span className="font-semibold" style={{ color: D.text }}>Total</span>
          <span className="font-semibold tabular-nums" style={{ color: D.text }}>
            {formatCents(p.totalCents)}
          </span>
        </div>
      </div>

      <div
        className="rounded-lg p-3 flex items-center gap-3 text-[11px]"
        style={{ background: D.bg, border: `1px solid ${D.line}`, color: D.dim }}
      >
        <span className="inline-flex items-center gap-1">
          <TokenIcon symbol={p.token} size={14} />
          {p.token}
        </span>
        <span style={{ color: D.line }}>·</span>
        <span className="inline-flex items-center gap-1">
          <NetworkIcon network={p.network} size={12} />
          {networkLabel(p.network)}
        </span>
        <span className="ml-auto font-mono text-[10px]" style={{ color: D.faint }}>
          {shortenAddress(p.address, 6, 6)}
        </span>
      </div>
    </div>
  );
}

function TicketReceipt(p: ReceiptInner) {
  // Client-guard the print timestamp so the static-export prerender and first
  // hydration pass agree (no Date() in the render path until mounted).
  const [printedAt, setPrintedAt] = useState<string | null>(null);
  useEffect(() => {
    setPrintedAt(
      new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
    );
  }, []);

  // Ink hairline "tear" rule — the classic dashed line of thermal paper.
  const ink = "#1A1A1A";
  const dashed = "repeating-linear-gradient(90deg, #BDBDBD 0 3px, transparent 3px 7px)";

  // Perforated top + bottom edges: two half-height mask layers unioned (the
  // default 'add' composite), so no fragile mask-composite is needed and the
  // ticket degrades to a plain card if masks are unsupported.
  const perfMask =
    "radial-gradient(circle at 7px 0, transparent 0 5px, #000 5.5px) 0 0 / 14px 51% repeat-x, " +
    "radial-gradient(circle at 7px 100%, transparent 0 5px, #000 5.5px) 0 100% / 14px 51% repeat-x";

  return (
    <div
      className="relative mx-auto max-w-[320px] text-[11px] leading-[1.45]"
      style={{
        fontFamily: `var(--font-mono), "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`,
        color: ink,
        background: "linear-gradient(180deg,#FFFFFF,#FCFCFA)",
        WebkitMask: perfMask,
        mask: perfMask,
        boxShadow: "0 18px 40px -14px rgba(16,24,40,0.32)",
        padding: "24px 20px 22px",
      }}
    >
      {/* Brand block */}
      <div className="flex flex-col items-center gap-1.5 text-center">
        <PopXLogo size={22} />
        <div className="text-[9px] uppercase tracking-[0.28em]" style={{ color: "#6B6B6B" }}>
          {p.storeLocation ?? p.storeName}
        </div>
        <div className="text-[9px]" style={{ color: "#8A8A8A" }}>
          125 Seongsu-ro · Seongdong-gu · popx.store
        </div>
      </div>

      <Perf dashed={dashed} label="CUSTOMER RECEIPT" />

      {/* Order meta */}
      <div className="flex flex-col gap-0.5 text-[10px]" style={{ color: "#4A4A4A" }}>
        <MetaRow k="DATE" v={printedAt ?? "—"} />
        <MetaRow k="ORDER" v={`#${p.receiptNumber}`} />
        <MetaRow k="LANE / CASHIER" v="02 / C-04" />
      </div>

      <Perf dashed={dashed} />

      {/* Itemized — one block per line item, unit price under the name */}
      <div className="flex flex-col gap-2">
        {p.items.map(({ product, qty }) => (
          <div key={product.id}>
            <div className="uppercase tracking-[0.02em]" style={{ fontWeight: 700 }}>
              {product.name}
            </div>
            <div className="flex justify-between" style={{ color: "#6B6B6B" }}>
              <span className="tabular-nums">
                {qty} @ {formatCents(product.price)}
              </span>
              <span className="tabular-nums" style={{ color: ink }}>
                {formatCents(product.price * qty)}
              </span>
            </div>
          </div>
        ))}
      </div>

      <Perf dashed={dashed} />

      {/* Totals */}
      <div className="flex flex-col gap-0.5">
        <div className="flex justify-between" style={{ color: "#4A4A4A" }}>
          <span>SUBTOTAL</span>
          <span className="tabular-nums">{formatCents(p.subtotalCents)}</span>
        </div>
        <div className="flex justify-between" style={{ color: "#4A4A4A" }}>
          <span>TAX</span>
          <span className="tabular-nums">{formatCents(p.taxCents)}</span>
        </div>
        <div className="flex justify-between items-baseline mt-1 text-[15px]" style={{ fontWeight: 800 }}>
          <span className="tracking-[0.04em]">TOTAL</span>
          <span className="tabular-nums">{formatCents(p.totalCents)}</span>
        </div>
      </div>

      <Perf dashed={dashed} label="TENDER" />

      {/* Payment / tender block */}
      <div className="flex flex-col gap-0.5 text-[10px]" style={{ color: "#4A4A4A" }}>
        <MetaRow k="PAID" v={`${p.token}  ${formatCents(p.totalCents)}`} />
        <MetaRow k="RAIL" v={`Digital dollars · ${networkLabel(p.network)}`} />
        <MetaRow k="WALLET" v={shortenAddress(p.address, 6, 6)} />
        <MetaRow k="AUTH" v={`${p.receiptNumber}-${p.address.slice(2, 8).toUpperCase()}`} />
        <div className="flex justify-between">
          <span>STATUS</span>
          <span style={{ fontWeight: 700, color: SIGNAL.deep }}>● SETTLED</span>
        </div>
      </div>

      <Perf dashed={dashed} />

      {/* Faux 1D barcode — irregular bar widths sell the printed-ticket look. */}
      <div
        aria-hidden
        className="h-11 mt-1"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, #141414 0 2px, transparent 2px 4px, #141414 4px 5px, transparent 5px 8px, #141414 8px 11px, transparent 11px 13px, #141414 13px 14px, transparent 14px 17px)",
        }}
      />
      <div className="text-center text-[10px] tracking-[0.42em] mt-1.5" style={{ color: "#141414" }}>
        {p.receiptNumber}
      </div>

      <div className="mt-3 text-center text-[11px] tracking-[0.34em]" style={{ fontWeight: 800 }}>
        ★ THANK YOU ★
      </div>
      <div className="text-center text-[9px] mt-1 leading-relaxed" style={{ color: "#8A8A8A" }}>
        Every box is one of six. Keep your receipt for
        <br />returns within 30 days · Powered by Stableyard
      </div>
    </div>
  );
}

function Perf({ dashed, label }: { dashed: string; label?: string }) {
  if (label) {
    return (
      <div className="flex items-center gap-2 my-2.5">
        <span aria-hidden className="h-px flex-1" style={{ backgroundImage: dashed }} />
        <span className="text-[8px] tracking-[0.22em]" style={{ color: "#9A9A9A" }}>
          {label}
        </span>
        <span aria-hidden className="h-px flex-1" style={{ backgroundImage: dashed }} />
      </div>
    );
  }
  return <div aria-hidden className="h-px my-2.5" style={{ backgroundImage: dashed }} />;
}

function MetaRow({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="flex-shrink-0" style={{ color: "#9A9A9A" }}>
        {k}
      </span>
      <span className="text-right tabular-nums truncate" style={{ color: "#4A4A4A" }}>
        {v}
      </span>
    </div>
  );
}

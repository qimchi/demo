"use client";

import { useState } from "react";
import { POPX, SHADOW } from "@/lib/tokens";
import { fakeAddress } from "@/data/tokens";
import { Pill } from "@/components/ui/Pill";
import { StableyardMark } from "@/components/icons";
import { PopXLogo, ProductImage } from "../shared/PopXBrand";
import { DopeLogo } from "../shared/PaymentIntro";
import { DopeQRPay } from "../shared/DopeQRPay";
import { Receipt } from "../shared/Receipt";
import {
  formatCents,
  productById,
  type Product,
} from "../shared/products";

type Stage = "ready" | "paying" | "settled";

// Pre-filled in-store cart for the demo. Mirrors the PopX storefront catalog.
const CART: { productId: string; qty: number }[] = [
  { productId: "moveus", qty: 1 },
  { productId: "stickers", qty: 2 },
  { productId: "hoodie", qty: 1 },
];

const RECIPIENT = "popx@dope";

export default function PosPage() {
  const [stage, setStage] = useState<Stage>("ready");

  const items = CART.map(({ productId, qty }) => {
    const product = productById(productId)!;
    return { product, qty };
  });
  const subtotal = items.reduce(
    (acc, { product, qty }) => acc + product.price * qty,
    0,
  );
  const tax = 0;
  const total = subtotal + tax;
  const receiptNumber = String(Date.now()).slice(-6);

  return (
    <div
      className="absolute inset-0 flex flex-col overflow-hidden"
      style={{ background: POPX.bg }}
    >
      <PosHeader />

      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-0">
        <CartPane
          items={items}
          subtotal={subtotal}
          tax={tax}
          total={total}
          stage={stage}
          onCharge={() => setStage("paying")}
          onReset={() => setStage("ready")}
        />
        <CustomerPane
          stage={stage}
          onSettled={() => setStage("settled")}
          totalCents={total}
          items={items}
          subtotalCents={subtotal}
          taxCents={tax}
          receiptNumber={receiptNumber}
        />
      </div>
    </div>
  );
}

function PosHeader() {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between flex-shrink-0">
      <div className="flex items-center gap-3">
        <PopXLogo size={22} />
        <span className="hidden sm:inline-block w-px h-6 bg-gray-200" />
        <div className="hidden sm:block leading-tight">
          <p className="text-[12px] font-bold text-gray-900">Seoul Store</p>
          <p className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
            Lane 02 · POS Terminal
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Pill tone="green">Live</Pill>
        <span className="text-[10px] font-mono text-gray-400 hidden md:inline">
          Powered by Stableyard
        </span>
      </div>
    </header>
  );
}

/* ──────── Cart pane ──────── */

function CartPane({
  items,
  subtotal,
  tax,
  total,
  stage,
  onCharge,
  onReset,
}: {
  items: { product: Product; qty: number }[];
  subtotal: number;
  tax: number;
  total: number;
  stage: Stage;
  onCharge: () => void;
  onReset: () => void;
}) {
  return (
    <section className="flex flex-col min-h-0 border-r border-gray-200 bg-white">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h2 className="text-[13px] font-extrabold tracking-tight text-gray-900">
            YOUR CART
          </h2>
          <p className="text-[11px] text-gray-500">
            {items.length} items in basket
          </p>
        </div>
        {stage === "settled" && (
          <button
            onClick={onReset}
            className="text-[12px] font-semibold text-gray-700 hover:text-gray-900 px-3 py-1.5 rounded-full border border-gray-200"
          >
            New order
          </button>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-gray-100">
        {items.map(({ product, qty }) => (
          <CartRow key={product.id} product={product} qty={qty} />
        ))}
      </div>

      <div className="px-6 py-4 border-t border-gray-100 bg-white">
        <div className="space-y-1.5 text-[13px]">
          <Row label="Subtotal" value={formatCents(subtotal)} />
          <Row label="Tax" value={formatCents(tax)} muted />
        </div>
        <div className="mt-3 pt-3 border-t border-gray-200 flex justify-between items-baseline">
          <span className="text-[14px] font-extrabold tracking-tight text-gray-900">
            Total
          </span>
          <span
            className="text-[22px] font-extrabold tabular-nums"
            style={{ color: POPX.red }}
          >
            {formatCents(total)}
          </span>
        </div>
        <button
          onClick={onCharge}
          disabled={stage !== "ready"}
          className="mt-4 w-full h-12 rounded-full font-extrabold text-[14px] tracking-wide transition-all"
          style={{
            background: stage === "ready" ? POPX.yellow : "#E5E5E5",
            color: stage === "ready" ? POPX.black : "#9CA3AF",
            boxShadow:
              stage === "ready"
                ? "0 1px 0 rgba(0,0,0,0.05), 0 4px 12px -6px rgba(0,0,0,0.15)"
                : "none",
          }}
        >
          {stage === "ready" && `Charge ${formatCents(total)}`}
          {stage === "paying" && "Awaiting customer scan…"}
          {stage === "settled" && "Paid · Ready to print receipt"}
        </button>
      </div>
    </section>
  );
}

function CartRow({ product, qty }: { product: Product; qty: number }) {
  return (
    <div className="px-6 py-3 flex items-center gap-3">
      <ProductImage product={product} size={56} />
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold text-gray-900 truncate">
          {product.name}
        </p>
        <p className="text-[11px] text-gray-500">
          ×{qty} · {formatCents(product.price)} each
        </p>
      </div>
      <span className="text-[13px] font-semibold tabular-nums text-gray-900 flex-shrink-0">
        {formatCents(product.price * qty)}
      </span>
    </div>
  );
}

function Row({
  label,
  value,
  muted,
}: {
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <div
      className={`flex justify-between ${muted ? "text-gray-500" : "text-gray-700"}`}
    >
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}

/* ──────── Customer-facing pane ──────── */

function CustomerPane({
  stage,
  onSettled,
  totalCents,
  items,
  subtotalCents,
  taxCents,
  receiptNumber,
}: {
  stage: Stage;
  onSettled: () => void;
  totalCents: number;
  items: { product: Product; qty: number }[];
  subtotalCents: number;
  taxCents: number;
  receiptNumber: string;
}) {
  const address = fakeAddress("MOVE");
  return (
    <section
      className="flex flex-col min-h-0 overflow-y-auto"
      style={{ background: POPX.bg }}
    >
      <div className="px-6 py-4 border-b border-gray-100 bg-white flex items-center justify-between">
        <div>
          <h2 className="text-[13px] font-extrabold tracking-tight text-gray-900">
            CUSTOMER PAYS
          </h2>
          <p className="text-[11px] text-gray-500">
            {stage === "ready" && "Customer-facing display · Tap Charge to begin"}
            {stage === "paying" && "Awaiting scan from customer's Dope app"}
            {stage === "settled" && "Settled · receipt printed"}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-gray-900 px-2.5 py-1 rounded-full bg-white border border-gray-200">
          <DopeLogo size={14} />
          Dope
        </span>
      </div>

      <div className="flex-1 min-h-0 px-6 py-6 flex items-start justify-center">
        {stage === "ready" && <ReadyDisplay totalCents={totalCents} />}
        {stage === "paying" && (
          <DopeQRPay
            amountCents={totalCents}
            recipient={RECIPIENT}
            onSettled={onSettled}
          />
        )}
        {stage === "settled" && (
          <Receipt
            variant="ticket"
            storeName="PopX"
            storeLocation="Seoul Store · Lane 02"
            items={items}
            subtotalCents={subtotalCents}
            taxCents={taxCents}
            totalCents={totalCents}
            token="USDCx"
            network="MOVE"
            address={address}
            receiptNumber={receiptNumber}
          />
        )}
      </div>
    </section>
  );
}

function ReadyDisplay({ totalCents }: { totalCents: number }) {
  return (
    <div
      className="bg-white border border-gray-200 rounded-2xl px-7 py-7 max-w-[380px] w-full flex flex-col items-center gap-5 text-center"
      style={{ boxShadow: SHADOW.card }}
    >
      <div className="flex items-center gap-2">
        <DopeLogo size={22} />
        <span className="text-[15px] font-extrabold tracking-tight text-gray-900">
          Pay with Dope
        </span>
      </div>

      <div>
        <p className="text-[10px] uppercase tracking-[0.16em] font-semibold text-gray-400">
          Amount due
        </p>
        <p className="mt-1 text-[40px] font-extrabold tabular-nums tracking-tight text-gray-900 leading-none">
          {formatCents(totalCents)}
        </p>
        <p className="mt-1 text-[12px] text-gray-500">to {RECIPIENT}</p>
      </div>

      <div
        className="w-44 h-44 rounded-2xl flex items-center justify-center"
        style={{
          background: "#F3F4F6",
          border: "2px dashed #D4D4DC",
        }}
        aria-hidden
      >
        <DopeLogo size={56} />
      </div>

      <p className="text-[12px] text-gray-500 leading-relaxed max-w-[280px]">
        Tap{" "}
        <span className="px-1.5 py-0.5 rounded text-gray-900 font-extrabold" style={{ background: POPX.yellow }}>
          Charge
        </span>{" "}
        on the cashier terminal to generate the customer&rsquo;s payment QR.
      </p>

      <div className="w-full pt-3 border-t border-gray-100 flex items-center justify-center gap-1.5 text-[10px] text-gray-400">
        <StableyardMark size={12} />
        <span>Powered by Stableyard</span>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { D, SIGNAL, POPX } from "@/lib/tokens";
import { fakeAddress } from "@/data/tokens";
import { CheckIcon, StableyardMark } from "@/components/icons";
import { FakeQR } from "@/demos/components/FakeQR";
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
  // Client-only receipt number — a stable placeholder is rendered during the
  // static-export prerender / first hydration pass, then filled in on mount so
  // there's no server/client hydration mismatch.
  const [receiptNumber, setReceiptNumber] = useState("084417");
  useEffect(() => {
    setReceiptNumber(String(Date.now()).slice(-6));
  }, []);

  return (
    <div
      className="absolute inset-0 flex flex-col overflow-hidden"
      style={{ background: D.bg }}
    >
      <PosHeader />

      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-0">
        <CartPane
          items={items}
          subtotal={subtotal}
          tax={tax}
          total={total}
          stage={stage}
          receiptNumber={receiptNumber}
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
  // Live clock — client-only so the static export stays safe.
  const [now, setNow] = useState("");
  useEffect(() => {
    const fmt = () =>
      new Date().toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
    setNow(fmt());
    const id = window.setInterval(() => setNow(fmt()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <header
      className="px-6 py-3 flex items-center justify-between flex-shrink-0"
      style={{ background: D.surface, borderBottom: `1px solid ${D.line}` }}
    >
      <div className="flex items-center gap-3">
        <PopXLogo size={22} />
        <span className="hidden sm:inline-block w-px h-6" style={{ background: D.line }} />
        <div className="hidden sm:block leading-tight">
          <p className="text-[14px] font-bold" style={{ color: D.text }}>Seoul Store</p>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: D.faint }}>
            Lane 02 · POS Terminal
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2.5">
        <span
          className="hidden md:inline-flex items-center gap-2 rounded-full pl-1 pr-3 py-1"
          style={{ border: `1px solid ${D.line}` }}
        >
          <span
            className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold"
            style={{ background: POPX.yellow, color: POPX.black }}
          >
            C4
          </span>
          <span className="text-[11px] font-semibold" style={{ color: D.dim }}>Cashier 04</span>
        </span>
        <span className="hidden sm:inline font-mono text-[12px] tabular-nums" style={{ color: D.faint }}>
          {now}
        </span>
        {/* Live — inline mono status chip (signature mint) */}
        <span
          className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wide px-2 py-1 rounded-full"
          style={{ color: SIGNAL.base, background: SIGNAL.soft, border: `1px solid ${SIGNAL.ring}` }}
        >
          <span className="w-1.5 h-1.5 rounded-full sy-breathe" style={{ background: SIGNAL.base }} />
          Live
        </span>
        <span
          className="hidden md:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1"
          style={{ border: `1px solid ${D.line}` }}
        >
          <StableyardMark size={12} />
          <span className="font-mono text-[10px] font-semibold" style={{ color: D.dim }}>
            Stableyard
          </span>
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
  receiptNumber,
  onCharge,
  onReset,
}: {
  items: { product: Product; qty: number }[];
  subtotal: number;
  tax: number;
  total: number;
  stage: Stage;
  receiptNumber: string;
  onCharge: () => void;
  onReset: () => void;
}) {
  const ready = stage === "ready";
  const chargeStyle: React.CSSProperties =
    stage === "ready"
      ? {
          background: POPX.yellow,
          color: POPX.black,
          boxShadow: "0 10px 24px -10px rgba(250,235,54,0.55)",
        }
      : stage === "paying"
        ? { background: D.raised, color: D.faint, border: `1px solid ${D.lineHi}` }
        : {
            background: SIGNAL.base,
            color: SIGNAL.text,
            boxShadow: SIGNAL.glow,
          };

  return (
    <section
      className="flex flex-col min-h-0"
      style={{ background: D.surface, borderRight: `1px solid ${D.line}` }}
    >
      <div
        className="px-6 py-4 flex items-center justify-between"
        style={{ borderBottom: `1px solid ${D.line}` }}
      >
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-[13px] font-extrabold tracking-[-0.02em]" style={{ color: D.text }}>
              Current sale
            </h2>
            <span
              className="font-mono text-[11px] px-2 py-0.5 rounded-md"
              style={{ background: D.raised, color: D.dim, border: `1px solid ${D.line}` }}
            >
              #{receiptNumber}
            </span>
          </div>
          <p className="text-[11px] mt-0.5" style={{ color: D.faint }}>
            {items.length} items · Lane 02
          </p>
        </div>
        {stage === "settled" && (
          <button
            onClick={onReset}
            className="text-[12px] font-semibold px-3 py-1.5 rounded-full transition-colors"
            style={{ color: D.dim, border: `1px solid ${D.lineHi}` }}
          >
            New order
          </button>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto">
        {items.map(({ product, qty }, i) => (
          <CartRow key={product.id} product={product} qty={qty} first={i === 0} />
        ))}
      </div>

      <div className="px-6 py-4" style={{ borderTop: `1px solid ${D.line}`, background: D.surface }}>
        <div className="space-y-1.5 text-[13px]">
          <Row label="Subtotal" value={formatCents(subtotal)} />
          <Row label="Tax (0%)" value="—" muted />
        </div>
        <div
          className="mt-3 pt-3 flex justify-between items-baseline"
          style={{ borderTop: `1px solid ${D.line}` }}
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.16em]" style={{ color: D.faint }}>
            Total
          </span>
          <span
            className="text-[30px] font-extrabold tabular-nums leading-none tracking-[-0.03em]"
            style={{ color: D.text }}
          >
            {formatCents(total)}
          </span>
        </div>
        <button
          onClick={onCharge}
          disabled={!ready}
          className={`mt-4 w-full rounded-full font-extrabold text-[14px] tracking-wide transition-all ${
            ready ? "hover:-translate-y-px active:scale-[0.98]" : ""
          } ${stage === "paying" ? "animate-pulse" : ""}`}
          style={{ height: 52, ...chargeStyle }}
        >
          {stage === "ready" && `Charge ${formatCents(total)}`}
          {stage === "paying" && "Awaiting customer scan…"}
          {stage === "settled" && (
            <span className="inline-flex items-center justify-center gap-2">
              <CheckIcon size={16} /> Paid · Print receipt
            </span>
          )}
        </button>
      </div>
    </section>
  );
}

function CartRow({ product, qty, first }: { product: Product; qty: number; first: boolean }) {
  return (
    <div
      className="px-6 py-3 flex items-center gap-3"
      style={{ borderTop: first ? "none" : `1px solid ${D.line}` }}
    >
      <ProductImage product={product} size={60} className="!rounded-xl" />
      <div className="flex-1 min-w-0">
        <p className="text-[14px] font-semibold truncate" style={{ color: D.text }}>
          {product.name}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          <span
            className="font-mono text-[11px] px-1.5 py-0.5 rounded-lg"
            style={{ background: D.raised, color: D.dim, border: `1px solid ${D.line}` }}
          >
            ×{qty}
          </span>
          <span className="text-[11px] tabular-nums" style={{ color: D.faint }}>
            {formatCents(product.price)} ea
          </span>
        </div>
      </div>
      <span
        className="text-[15px] font-bold tabular-nums flex-shrink-0"
        style={{ color: D.text }}
      >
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
    <div className="flex justify-between" style={{ color: muted ? D.faint : D.dim }}>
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
      className="relative flex flex-col min-h-0 overflow-y-auto sy-grid-bg"
      style={{
        background:
          "radial-gradient(120% 70% at 50% 0%, rgba(250,235,54,0.16), transparent 60%), " + D.bg,
      }}
    >
      <div
        className="px-6 py-4 flex items-center justify-between"
        style={{ borderBottom: `1px solid ${D.line}`, background: D.surface }}
      >
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden
            className="w-1.5 h-6 rounded-full"
            style={{ background: POPX.yellow }}
          />
          <div>
            <h2 className="font-mono text-[12px] font-bold uppercase tracking-[0.18em]" style={{ color: D.text }}>
              CUSTOMER PAYS
            </h2>
            <p className="text-[11px] mt-0.5" style={{ color: D.dim }}>
              {stage === "ready" && "Present this screen to the customer"}
              {stage === "paying" && "Awaiting scan from customer's Dope app"}
              {stage === "settled" && "Settled · receipt printed"}
            </p>
          </div>
        </div>
        <span
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full"
          style={{ background: D.surface2, border: `1px solid ${D.lineHi}`, color: D.text }}
        >
          <DopeLogo size={14} />
          Dope
        </span>
      </div>

      <div className="flex-1 min-h-0 px-6 py-6 flex items-center justify-center">
        {stage === "ready" && (
          <ReadyDisplay totalCents={totalCents} address={address} />
        )}
        {stage === "paying" && (
          <DopeQRPay
            amountCents={totalCents}
            recipient={RECIPIENT}
            onSettled={onSettled}
          />
        )}
        {stage === "settled" && (
          <div className="w-full flex flex-col items-center gap-3">
            <div className="w-full max-w-[336px] flex flex-col items-center gap-2">
              <div
                className="w-full h-0.5 rounded-full sy-enter"
                style={{ background: SIGNAL.base, boxShadow: SIGNAL.glow }}
              />
              <p className="text-[11px]" style={{ color: D.dim }}>
                Receipt printed · hand to customer
              </p>
            </div>
            <Receipt
              variant="ticket"
              storeName="PopX"
              storeLocation="Seoul Store · Lane 02"
              items={items}
              subtotalCents={subtotalCents}
              taxCents={taxCents}
              totalCents={totalCents}
              token="USDT"
              network="MOVE"
              address={address}
              receiptNumber={receiptNumber}
            />
          </div>
        )}
      </div>
    </section>
  );
}

function ReadyDisplay({
  totalCents,
  address,
}: {
  totalCents: number;
  address: string;
}) {
  return (
    <div
      className="rounded-2xl px-7 py-7 max-w-[380px] w-full flex flex-col items-center gap-5 text-center"
      style={{
        background: D.surface,
        border: `1px solid ${D.line}`,
        boxShadow:
          "0 1px 0 rgba(255,255,255,0.7) inset, 0 18px 44px -22px rgba(16,24,40,0.28)",
      }}
    >
      <div
        className="inline-flex items-center gap-2 rounded-full pl-1.5 pr-3 py-1"
        style={{ background: POPX.black }}
      >
        <span
          className="w-6 h-6 rounded-full flex items-center justify-center"
          style={{ background: "#fff" }}
        >
          <DopeLogo size={16} />
        </span>
        <span className="text-[13px] font-extrabold tracking-[-0.01em]" style={{ color: "#fff" }}>
          Pay with Dope
        </span>
      </div>

      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: D.faint }}>
          Amount due
        </p>
        <p className="mt-1 text-[40px] font-extrabold tabular-nums tracking-[-0.03em] leading-none" style={{ color: D.text }}>
          {formatCents(totalCents)}
        </p>
        <span
          className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-semibold px-2.5 py-1 rounded-xl"
          style={{ background: D.surface2, border: `1px solid ${D.line}`, color: D.dim }}
        >
          <DopeLogo size={14} /> {RECIPIENT}
        </span>
      </div>

      {/* Blurred pre-scan code with a waiting pill — dark modules on white. */}
      <div
        className="relative flex items-center justify-center"
        style={{ width: 168, height: 168 }}
      >
        <div style={{ opacity: 0.22, filter: "blur(2px)" }} aria-hidden>
          <FakeQR seed={address} size={168} fgColor="#0A0B0E" bgColor="#FFFFFF" quiet={false} />
        </div>
        <span
          className="absolute inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-semibold"
          style={{ background: D.surface, border: `1px solid ${D.lineHi}`, color: D.dim, boxShadow: "0 4px 12px -6px rgba(16,24,40,0.3)" }}
        >
          <span className="relative flex h-2 w-2">
            <span
              className="absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping"
              style={{ background: POPX.yellow }}
            />
            <span
              className="relative inline-flex rounded-full h-2 w-2"
              style={{ background: POPX.yellow }}
            />
          </span>
          Waiting for cashier
        </span>
      </div>

      <p className="text-[12px] leading-relaxed max-w-[280px]" style={{ color: D.dim }}>
        Waiting for cashier to start the sale. Tap{" "}
        <span
          className="px-1.5 py-0.5 rounded font-extrabold"
          style={{ background: POPX.yellow, color: POPX.black }}
        >
          Charge
        </span>{" "}
        on the terminal to generate the payment QR.
      </p>

      <div
        className="w-full pt-3 flex items-center justify-center gap-1.5 font-mono text-[10px]"
        style={{ borderTop: `1px solid ${D.line}`, color: D.faint }}
      >
        <StableyardMark size={12} />
        <span>Powered by Stableyard</span>
      </div>
    </div>
  );
}

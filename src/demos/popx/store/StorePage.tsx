"use client";

import { useState } from "react";
import { D, SIGNAL, POPX } from "@/lib/tokens";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from "@/components/icons";
import { PopXHeader } from "../shared/PopXHeader";
import { PopXFooter } from "../shared/PopXFooter";
import { StepIndicator } from "../shared/StepIndicator";
import { ProductImage } from "../shared/PopXBrand";
import { PaymentModal } from "../shared/PaymentModal";
import {
  PRODUCTS,
  formatCents,
  productById,
  type Product,
} from "../shared/products";

type View = "browse" | "checkout";

export default function StorePage() {
  // Land on the website storefront. Picking a product moves to checkout.
  const [view, setView] = useState<View>("browse");
  const [productId, setProductId] = useState<string>(PRODUCTS[0].id);
  const [modalOpen, setModalOpen] = useState(false);
  const [paid, setPaid] = useState(false);

  const product = productById(productId)!;
  const items = [{ product, qty: 1 }];
  const subtotal = product.price;
  const tax = 0;
  const total = subtotal + tax;

  function buyProduct(id: string) {
    setProductId(id);
    setView("checkout");
    setPaid(false);
  }

  function onPaid() {
    setModalOpen(false);
    setPaid(true);
  }

  return (
    <div
      className="absolute inset-0 flex flex-col overflow-y-auto sy-grid-bg"
      style={{
        background:
          "radial-gradient(80% 46% at 50% -10%, rgba(250,235,54,0.08) 0%, rgba(250,235,54,0) 55%), #FAFAF7",
      }}
    >
      <PopXHeader />

      <main className="flex-1 w-full">
        {view === "browse" && (
          <BrowseView onBuy={buyProduct} onJumpToHero={(id) => buyProduct(id)} />
        )}
        {view === "checkout" && (
          <CheckoutView
            product={product}
            subtotalCents={subtotal}
            taxCents={tax}
            totalCents={total}
            paid={paid}
            onPay={() => setModalOpen(true)}
            onSwitchProduct={() => setView("browse")}
            onResetAfterPaid={() => {
              setPaid(false);
            }}
          />
        )}
      </main>

      <PopXFooter />

      <PaymentModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onComplete={onPaid}
        items={items}
        subtotalCents={subtotal}
        taxCents={tax}
      />
    </div>
  );
}

/* ──────── BROWSE ──────── */

function BrowseView({
  onBuy,
}: {
  onBuy: (productId: string) => void;
  onJumpToHero: (id: string) => void;
}) {
  // MOVEUS is the hero feature; the other two go in the secondary grid.
  const hero = productById("moveus")!;
  const rest = PRODUCTS.filter((p) => p.id !== hero.id);
  return (
    <div className="mx-auto max-w-[1180px] px-6 py-10 md:py-12 flex flex-col gap-12">
      <Hero product={hero} onBuy={() => onBuy(hero.id)} />
      <ShopGrid products={rest} onBuy={onBuy} />
      <TrustStrip />
    </div>
  );
}

function Hero({ product, onBuy }: { product: Product; onBuy: () => void }) {
  return (
    <section
      className="relative overflow-hidden rounded-[28px]"
      style={{ background: D.surface, border: `1px solid ${D.line}` }}
    >
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(280px,420px)]">
        <div className="px-7 md:px-10 py-10 md:py-14 flex flex-col gap-5 max-w-2xl">
          <span
            className="self-start inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] px-2.5 py-1 rounded-full"
            style={{ background: POPX.yellow, color: POPX.black }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: POPX.black }} />
            New drop · Limited
          </span>
          <h1
            className="text-3xl md:text-5xl font-extrabold tracking-[-0.03em] leading-[1.0]"
            style={{ color: D.text }}
          >
            Internet-native gear,
            <br />
            <span style={{ color: D.faint }}>packed in vinyl.</span>
          </h1>
          <p
            className="text-[15px] leading-relaxed max-w-md"
            style={{ color: D.dim }}
          >
            Six characters. One blind box. Drop the right knit and you&rsquo;re
            on the leaderboard. Pay with a card, your wallet, or digital
            dollars — settles instantly to PopX.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={onBuy}
              className="inline-flex items-center gap-1.5 h-11 px-5 rounded-full text-[13px] font-extrabold transition-transform active:scale-[0.99]"
              style={{
                background: POPX.yellow,
                color: POPX.black,
                boxShadow: "0 8px 22px -10px rgba(250,235,54,0.55)",
              }}
            >
              Shop the drop
              <ArrowRightIcon size={12} />
            </button>
            <span className="text-[12px]" style={{ color: D.faint }}>
              From{" "}
              <span className="font-semibold tabular-nums" style={{ color: D.text }}>
                {formatCents(product.price)}
              </span>{" "}
              · Free worldwide shipping
            </span>
          </div>
        </div>

        <div
          className="relative flex items-center justify-center p-6 md:p-10"
          style={{
            background: `radial-gradient(120% 90% at 50% 22%, #FFFFFF, ${D.surface2})`,
            borderLeft: `1px solid ${D.line}`,
          }}
        >
          <div
            className="w-full max-w-[320px] aspect-square"
            style={{ filter: "drop-shadow(0 26px 40px rgba(16,24,40,0.22))" }}
          >
            <ProductImage
              product={product}
              size={9999}
              className="!w-full !h-full !rounded-2xl"
            />
          </div>
          {/* Decorative yellow pattern strips */}
          <div
            aria-hidden
            className="absolute top-0 left-0 right-0 h-2 opacity-90"
            style={{
              background: `repeating-linear-gradient(45deg, ${POPX.yellow} 0 6px, transparent 6px 12px)`,
            }}
          />
          <div
            aria-hidden
            className="absolute bottom-0 left-0 right-0 h-2 opacity-90"
            style={{
              background: `repeating-linear-gradient(45deg, ${POPX.yellow} 0 6px, transparent 6px 12px)`,
            }}
          />
        </div>
      </div>
    </section>
  );
}

function ShopGrid({
  products,
  onBuy,
}: {
  products: readonly Product[];
  onBuy: (productId: string) => void;
}) {
  return (
    <section className="flex flex-col gap-5">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <span
            className="font-mono text-[11px] uppercase tracking-[0.18em]"
            style={{ color: D.faint }}
          >
            popx / catalog
          </span>
          <h2
            className="mt-1.5 text-[22px] font-extrabold tracking-[-0.03em]"
            style={{ color: D.text }}
          >
            More from PopX
          </h2>
        </div>
        <a
          className="text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
          style={{ color: D.dim }}
        >
          View all
          <ArrowRightIcon size={11} />
        </a>
      </div>
      {/* Hairline-bordered grid — no gaps, shared 1px lines like the hub. */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px overflow-hidden rounded-2xl"
        style={{ background: D.line, border: `1px solid ${D.line}` }}
      >
        {products.map((p) => (
          <ProductCard key={p.id} product={p} onBuy={() => onBuy(p.id)} />
        ))}
        {products.length % 3 !== 0 && (
          <div className="hidden lg:block" style={{ background: D.bg }} aria-hidden />
        )}
      </div>
    </section>
  );
}

function TrustStrip() {
  const items = [
    { title: "Pay your way", body: "Card, wallet, or any stablecoin — one widget." },
    { title: "Ships worldwide", body: "Tracked from Seoul. Free over $50." },
    { title: "Authentic only", body: "Every piece individually serialized." },
  ];
  return (
    <section
      className="grid grid-cols-1 sm:grid-cols-3 gap-px overflow-hidden rounded-2xl mb-2"
      style={{ background: D.line, border: `1px solid ${D.line}` }}
    >
      {items.map((it) => (
        <div key={it.title} className="px-5 py-4" style={{ background: D.bg }}>
          <p className="text-[13px] font-bold" style={{ color: D.text }}>
            {it.title}
          </p>
          <p className="text-[12px] mt-0.5 leading-relaxed" style={{ color: D.faint }}>
            {it.body}
          </p>
        </div>
      ))}
    </section>
  );
}

function ProductCard({
  product,
  onBuy,
}: {
  product: Product;
  onBuy: () => void;
}) {
  return (
    <div
      className="group overflow-hidden flex flex-col transition-colors"
      style={{ background: D.bg }}
      onMouseEnter={(e) => (e.currentTarget.style.background = D.surface)}
      onMouseLeave={(e) => (e.currentTarget.style.background = D.bg)}
    >
      <div className="aspect-square w-full">
        <ProductImage product={product} size={9999} className="!w-full !h-full !rounded-none !border-0" />
      </div>
      <div className="p-4 flex flex-col gap-2 flex-1">
        <h3
          className="text-[14px] font-bold leading-snug line-clamp-2 min-h-[2.6em]"
          style={{ color: D.text }}
        >
          {product.name}
        </h3>
        <p className="text-[11px] line-clamp-2" style={{ color: D.faint }}>
          {product.blurb}
        </p>
        <div className="mt-auto pt-3 flex items-center justify-between">
          <span className="text-[16px] font-bold tabular-nums" style={{ color: D.text }}>
            {formatCents(product.price)}
          </span>
          <button
            onClick={onBuy}
            className="inline-flex items-center gap-1 h-9 px-4 rounded-full text-[12px] font-bold transition-transform active:scale-[0.98]"
            style={{ background: POPX.yellow, color: POPX.black }}
          >
            Buy
            <ArrowRightIcon size={11} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ──────── CHECKOUT ──────── */

function CheckoutView({
  product,
  subtotalCents,
  taxCents,
  totalCents,
  paid,
  onPay,
  onSwitchProduct,
  onResetAfterPaid,
}: {
  product: Product;
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
  paid: boolean;
  onPay: () => void;
  onSwitchProduct: () => void;
  onResetAfterPaid: () => void;
}) {
  return (
    <div className="mx-auto max-w-[760px] px-6 pt-8 pb-12 flex flex-col gap-8 items-center">
      <StepIndicator active={paid ? 2 : 1} />

      <button
        onClick={onSwitchProduct}
        className="self-start inline-flex items-center gap-1 text-[12px] transition-colors"
        style={{ color: D.dim }}
      >
        <ArrowLeftIcon size={11} />
        Browse other products
      </button>

      <div
        className="w-full rounded-2xl p-6"
        style={{ background: D.surface, border: `1px solid ${D.line}` }}
      >
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-[15px] font-extrabold tracking-[-0.02em]" style={{ color: D.text }}>
            Your order
          </h2>
          <span
            className="font-mono text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full"
            style={{ background: D.raised, color: D.dim, border: `1px solid ${D.line}` }}
          >
            1 item
          </span>
        </div>

        <div
          className="rounded-xl p-4 flex items-start gap-4"
          style={{ border: `1px solid ${D.line}`, background: D.bg }}
        >
          <ProductImage product={product} size={108} />
          <div className="flex-1 min-w-0">
            <h3 className="text-[14px] font-bold leading-snug" style={{ color: D.text }}>
              {product.name}
            </h3>
            <p className="text-[11px] mt-1" style={{ color: D.faint }}>×1</p>
            <p className="text-[14px] font-semibold mt-2 tabular-nums" style={{ color: D.text }}>
              {formatCents(product.price)}
            </p>
          </div>
        </div>

        <div
          className="mt-5 rounded-xl"
          style={{ background: D.bg, border: `1px solid ${D.line}`, padding: "14px 16px" }}
        >
          <div className="space-y-2 text-[13px]">
            <Row label="Subtotal" value={formatCents(subtotalCents)} />
            <Row label="Tax" value={formatCents(taxCents)} />
          </div>
          <div
            className="mt-3 pt-3 flex justify-between items-baseline"
            style={{ borderTop: `1px solid ${D.line}` }}
          >
            <span className="text-[15px] font-extrabold tracking-[-0.02em]" style={{ color: D.text }}>
              Total
            </span>
            <span className="text-[26px] font-extrabold tabular-nums tracking-[-0.03em] leading-none" style={{ color: D.text }}>
              {formatCents(totalCents)}
            </span>
          </div>
        </div>

        <div className="mt-5">
          {!paid ? (
            <button
              onClick={onPay}
              className="w-full rounded-[14px] font-extrabold text-[14px] transition-transform active:scale-[0.99]"
              style={{
                height: 52,
                background: POPX.yellow,
                color: POPX.black,
                fontWeight: 800,
                boxShadow: "0 10px 24px -12px rgba(250,235,54,0.6)",
              }}
            >
              Pay {formatCents(totalCents)}
            </button>
          ) : (
            <PaidBlock onReset={onResetAfterPaid} onSwitchProduct={onSwitchProduct} />
          )}
        </div>

        <p className="mt-3 text-[11px] text-center" style={{ color: D.faint }}>
          Shipping fee will be collected separately at the &ldquo;Ready to Ship&rdquo; stage.
        </p>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between" style={{ color: D.dim }}>
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}

function PaidBlock({
  onReset,
  onSwitchProduct,
}: {
  onReset: () => void;
  onSwitchProduct: () => void;
}) {
  return (
    <div
      className="rounded-xl px-4 py-3 flex items-center gap-3"
      style={{ background: SIGNAL.soft, border: `1px solid ${SIGNAL.ring}` }}
    >
      <span
        className="sy-pop w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ background: SIGNAL.base, color: SIGNAL.text, boxShadow: SIGNAL.glow }}
      >
        <CheckIcon size={16} />
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold" style={{ color: D.text }}>
          Order paid · settled to PopX
        </p>
        <p className="text-[11px]" style={{ color: D.dim }}>
          A receipt has been issued. Try another product to run the flow again.
        </p>
      </div>
      <button
        onClick={() => {
          onReset();
          onSwitchProduct();
        }}
        className="text-[12px] font-semibold px-3 py-1.5 rounded-full transition-colors"
        style={{ color: D.dim, border: `1px solid ${D.lineHi}`, background: D.surface }}
      >
        Browse
      </button>
    </div>
  );
}

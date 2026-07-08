"use client";

import { useState } from "react";
import { POPX } from "@/lib/tokens";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/icons";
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
      className="absolute inset-0 flex flex-col overflow-y-auto"
      style={{ background: POPX.bg }}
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
      className="relative overflow-hidden rounded-3xl border border-gray-200 bg-white"
      style={{ boxShadow: "0 1px 4px -1px rgba(0,0,0,0.04)" }}
    >
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(280px,420px)]">
        <div className="px-7 md:px-10 py-10 md:py-14 flex flex-col gap-5 max-w-2xl">
          <span
            className="self-start inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-900 px-2.5 py-1 rounded-full"
            style={{ background: POPX.yellow }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-gray-900" />
            New drop · Limited
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-gray-900 leading-[1.02]">
            Internet-native gear,
            <br />
            packed in vinyl.
          </h1>
          <p className="text-[15px] text-gray-600 leading-relaxed max-w-md">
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
                boxShadow: "0 1px 0 rgba(0,0,0,0.05), 0 6px 14px -8px rgba(0,0,0,0.18)",
              }}
            >
              Shop the drop
              <ArrowRightIcon size={12} />
            </button>
            <span className="text-[12px] text-gray-500">
              From <span className="font-semibold text-gray-900 tabular-nums">{formatCents(product.price)}</span> · Free worldwide shipping
            </span>
          </div>
        </div>

        <div className="relative bg-[#0E3B22] flex items-center justify-center p-6 md:p-10">
          <div className="w-full max-w-[320px] aspect-square">
            <ProductImage
              product={product}
              size={9999}
              className="!w-full !h-full !rounded-2xl !border-0"
            />
          </div>
          {/* Decorative pattern strips */}
          <div
            aria-hidden
            className="absolute top-0 left-0 right-0 h-2 opacity-70"
            style={{
              background: "repeating-linear-gradient(45deg, #F4D34A 0 6px, transparent 6px 12px)",
            }}
          />
          <div
            aria-hidden
            className="absolute bottom-0 left-0 right-0 h-2 opacity-70"
            style={{
              background: "repeating-linear-gradient(45deg, #F4D34A 0 6px, transparent 6px 12px)",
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
          <h2 className="text-[22px] font-extrabold tracking-tight text-gray-900">
            More from PopX
          </h2>
          <p className="text-[13px] text-gray-500 mt-0.5">
            Stickers, hoodies, and the occasional one-off.
          </p>
        </div>
        <a className="text-[12px] font-semibold text-gray-700 hover:text-gray-900 inline-flex items-center gap-1">
          View all
          <ArrowRightIcon size={11} />
        </a>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} onBuy={() => onBuy(p.id)} />
        ))}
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
    <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-2">
      {items.map((it) => (
        <div
          key={it.title}
          className="rounded-xl border border-gray-200 bg-white px-5 py-4"
        >
          <p className="text-[13px] font-bold text-gray-900">{it.title}</p>
          <p className="text-[12px] text-gray-500 mt-0.5 leading-relaxed">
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
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col">
      <div className="aspect-square w-full">
        <ProductImage product={product} size={9999} className="!w-full !h-full !rounded-none !border-0" />
      </div>
      <div className="p-4 flex flex-col gap-2 flex-1">
        <h3 className="text-[14px] font-bold text-gray-900 leading-snug line-clamp-2 min-h-[2.6em]">
          {product.name}
        </h3>
        <p className="text-[11px] text-gray-500 line-clamp-2">{product.blurb}</p>
        <div className="mt-auto pt-3 flex items-center justify-between">
          <span className="text-[16px] font-bold tabular-nums text-gray-900">
            {formatCents(product.price)}
          </span>
          <button
            onClick={onBuy}
            className="inline-flex items-center gap-1 h-9 px-4 rounded-full text-[12px] font-bold"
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
        className="self-start inline-flex items-center gap-1 text-[12px] text-gray-500 hover:text-gray-900"
      >
        <ArrowLeftIcon size={11} />
        Browse other products
      </button>

      <div className="w-full bg-white border border-gray-200 rounded-2xl p-6">
        <div className="flex items-baseline gap-3 mb-4">
          <h2 className="text-[14px] font-extrabold tracking-tight text-gray-900">YOUR ORDER</h2>
          <span className="text-[11px] font-semibold text-gray-500">1 ITEM</span>
        </div>

        <div className="rounded-xl border border-gray-200 p-4 flex items-start gap-4">
          <ProductImage product={product} size={108} />
          <div className="flex-1 min-w-0">
            <h3 className="text-[14px] font-bold text-gray-900 leading-snug">
              {product.name}
            </h3>
            <p className="text-[11px] text-gray-500 mt-1">×1</p>
            <p className="text-[14px] font-semibold text-gray-900 mt-2 tabular-nums">
              {formatCents(product.price)}
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-2 text-[13px]">
          <Row label="Subtotal" value={formatCents(subtotalCents)} />
          <Row label="Tax:" value={formatCents(taxCents)} />
        </div>

        <div className="mt-3 pt-3 border-t border-gray-200 flex justify-between items-baseline">
          <span className="text-[15px] font-extrabold tracking-tight text-gray-900">Total</span>
          <span className="text-[22px] font-extrabold tabular-nums" style={{ color: POPX.red }}>
            {formatCents(totalCents)}
          </span>
        </div>

        <div className="mt-5">
          {!paid ? (
            <button
              onClick={onPay}
              className="w-full h-12 rounded-full font-extrabold text-[14px] tracking-wide transition-transform active:scale-[0.99]"
              style={{
                background: POPX.yellow,
                color: POPX.black,
                boxShadow: "0 1px 0 rgba(0,0,0,0.05), 0 4px 12px -6px rgba(0,0,0,0.15)",
              }}
            >
              Proceed To Pay
            </button>
          ) : (
            <PaidBlock onReset={onResetAfterPaid} onSwitchProduct={onSwitchProduct} />
          )}
        </div>

        <p className="mt-3 text-[11px] text-gray-500 text-center">
          Shipping fee will be collected separately at the &ldquo;Ready to Ship&rdquo; stage.
        </p>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-gray-700">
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
    <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-4 py-3 flex items-center gap-3">
      <span
        className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0"
        aria-hidden
      >
        ✓
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold text-gray-900">Order paid · settled to PopX</p>
        <p className="text-[11px] text-gray-500">A receipt has been issued. Try another product to run the flow again.</p>
      </div>
      <button
        onClick={() => {
          onReset();
          onSwitchProduct();
        }}
        className="text-[12px] font-semibold text-gray-700 hover:text-gray-900 px-3 py-1.5 rounded-full border border-gray-200 bg-white"
      >
        Browse
      </button>
    </div>
  );
}

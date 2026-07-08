"use client";

import { CheckIcon } from "@/components/icons";
import { TokenIcon } from "@/components/ui/TokenIcon";
import { NetworkIcon } from "@/components/ui/NetworkIcon";
import { networkLabel } from "@/data/networks";
import type { Network } from "@/data/tokens";
import { POPX } from "@/lib/tokens";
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
          className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center"
          style={{ boxShadow: "0 8px 22px -8px rgba(16,185,129,0.5)" }}
        >
          <CheckIcon size={22} />
        </span>
        <p className="text-[15px] font-semibold text-gray-900">Paid {formatCents(p.totalCents)}</p>
        <p className="text-[11px] text-gray-500">
          Settled to {p.storeName} · {networkLabel(p.network)}
        </p>
      </div>

      <div className="border border-gray-200 rounded-lg overflow-hidden text-[12px] bg-white">
        <div className="px-3 py-2 bg-gray-50/60 border-b border-gray-100 flex items-center justify-between">
          <span className="text-[10px] uppercase font-semibold text-gray-500 tracking-wider">
            Order summary
          </span>
          <span className="font-mono text-[10px] text-gray-400">#{p.receiptNumber}</span>
        </div>
        {p.items.map(({ product, qty }) => (
          <div key={product.id} className="px-3 py-2 flex items-center justify-between border-b border-gray-100 last:border-b-0">
            <div className="flex items-baseline gap-2 min-w-0">
              <span className="text-gray-500 tabular-nums">{qty}×</span>
              <span className="text-gray-900 truncate">{product.name}</span>
            </div>
            <span className="text-gray-900 tabular-nums">{formatCents(product.price * qty)}</span>
          </div>
        ))}
        <div className="px-3 py-2 flex justify-between text-gray-600">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatCents(p.subtotalCents)}</span>
        </div>
        <div className="px-3 pb-2 flex justify-between text-gray-600">
          <span>Tax</span>
          <span className="tabular-nums">{formatCents(p.taxCents)}</span>
        </div>
        <div className="px-3 py-2 flex justify-between border-t border-gray-100 bg-gray-50/40">
          <span className="font-semibold text-gray-900">Total</span>
          <span className="font-semibold tabular-nums" style={{ color: POPX.red }}>
            {formatCents(p.totalCents)}
          </span>
        </div>
      </div>

      <div className="border border-gray-200 rounded-lg p-3 flex items-center gap-3 text-[11px] bg-white">
        <span className="inline-flex items-center gap-1">
          <TokenIcon symbol={p.token} size={14} />
          {p.token}
        </span>
        <span className="text-gray-300">·</span>
        <span className="inline-flex items-center gap-1">
          <NetworkIcon network={p.network} size={12} />
          {networkLabel(p.network)}
        </span>
        <span className="ml-auto font-mono text-[10px] text-gray-500">
          {shortenAddress(p.address, 6, 6)}
        </span>
      </div>
    </div>
  );
}

function TicketReceipt(p: ReceiptInner) {
  const dashed = `repeating-linear-gradient(90deg, #9CA3AF 0 4px, transparent 4px 8px)`;
  return (
    <div className="font-mono text-[11px] bg-white text-gray-900 max-w-[320px] mx-auto px-5 py-5 rounded-md relative" style={{ boxShadow: "0 6px 20px -6px rgba(0,0,0,0.15)" }}>
      <div aria-hidden className="absolute top-0 left-0 right-0 h-1.5" style={{
        background: "radial-gradient(circle at 6px 100%, transparent 0 5px, #fff 5px)", backgroundSize: "12px 12px"
      }} />
      <div aria-hidden className="absolute bottom-0 left-0 right-0 h-1.5" style={{
        background: "radial-gradient(circle at 6px 0%, transparent 0 5px, #fff 5px)", backgroundSize: "12px 12px"
      }} />

      <div className="text-center mb-3">
        <div className="text-[16px] font-extrabold tracking-tight">{p.storeName.toUpperCase()}</div>
        {p.storeLocation && (
          <div className="text-[10px] tracking-widest uppercase text-gray-500">{p.storeLocation}</div>
        )}
        <div className="text-[10px] text-gray-500 mt-1">
          {new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
        </div>
      </div>

      <div aria-hidden className="h-px my-2" style={{ backgroundImage: dashed }} />

      <div className="flex flex-col gap-1">
        {p.items.map(({ product, qty }) => (
          <div key={product.id} className="flex justify-between gap-3">
            <span className="truncate">
              <span className="text-gray-500">{qty}×</span> {product.name}
            </span>
            <span className="tabular-nums flex-shrink-0">{formatCents(product.price * qty)}</span>
          </div>
        ))}
      </div>

      <div aria-hidden className="h-px my-2" style={{ backgroundImage: dashed }} />

      <div className="flex justify-between"><span>Subtotal</span><span className="tabular-nums">{formatCents(p.subtotalCents)}</span></div>
      <div className="flex justify-between text-gray-500"><span>Tax</span><span className="tabular-nums">{formatCents(p.taxCents)}</span></div>
      <div className="flex justify-between font-bold text-[12px] mt-1"><span>TOTAL</span><span className="tabular-nums" style={{ color: POPX.red }}>{formatCents(p.totalCents)}</span></div>

      <div aria-hidden className="h-px my-2" style={{ backgroundImage: dashed }} />

      <div className="text-[10px] leading-relaxed">
        <div className="flex justify-between"><span>Payment</span><span>Digital dollars</span></div>
        <div className="flex justify-between"><span>Asset</span><span>{p.token} · {networkLabel(p.network)}</span></div>
        <div className="flex justify-between"><span>Address</span><span className="text-gray-500">{shortenAddress(p.address, 4, 4)}</span></div>
        <div className="flex justify-between"><span>Status</span><span className="font-semibold text-emerald-600">SETTLED</span></div>
        <div className="flex justify-between"><span>Receipt #</span><span>{p.receiptNumber}</span></div>
      </div>

      <div aria-hidden className="h-px my-2" style={{ backgroundImage: dashed }} />

      <div className="text-center text-[10px] text-gray-500 leading-relaxed">
        Thank you for shopping with {p.storeName}.
        <br />Powered by Stableyard.
      </div>
    </div>
  );
}

// Mock catalog for the PopX demos. Names + framing match the real PopX
// store style: branded series naming, Movement/MOVEUS hero plushie.
// Prices in USD cents to keep cart math exact.

export type Product = {
  id: string;
  name: string;
  blurb: string;
  /** USD cents */
  price: number;
  /** Visual treatment of the placeholder product image. */
  variant: "movement" | "stickers" | "hoodie";
};

export const PRODUCTS: readonly Product[] = [
  {
    id: "moveus",
    name: "The MOVEUS Series — Vinyl Plush Blind Box",
    blurb: "Vinyl-knit mascot. One of six hidden variants per box.",
    price: 3000,
    variant: "movement",
  },
  {
    id: "stickers",
    name: "PopX Sticker Pack",
    blurb: "Six die-cut vinyls. Holographic finish.",
    price: 900,
    variant: "stickers",
  },
  {
    id: "hoodie",
    name: "Limited Edition Hoodie",
    blurb: "Heavyweight cotton. Embroidered logomark.",
    price: 8900,
    variant: "hoodie",
  },
];

export function productById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function formatCents(cents: number): string {
  return `$${(cents / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

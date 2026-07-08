// Deterministic decorative QR. Doesn't decode — but reads as a QR at a glance,
// which is all a sales-call demo needs. Seeded by a string so the same address
// always renders the same pattern.

import { memo } from "react";

const SIZE = 21; // standard "version 1" QR proportions

function hash32(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function nextRand(state: { s: number }): number {
  // xorshift32
  let x = state.s;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  state.s = x >>> 0;
  return state.s / 0xffffffff;
}

function isFinderArea(x: number, y: number) {
  // 7x7 finder patterns at top-left, top-right, bottom-left.
  const tl = x < 8 && y < 8;
  const tr = x >= SIZE - 8 && y < 8;
  const bl = x < 8 && y >= SIZE - 8;
  return tl || tr || bl;
}

function inFinder(x: number, y: number, ox: number, oy: number) {
  const lx = x - ox;
  const ly = y - oy;
  if (lx < 0 || ly < 0 || lx > 6 || ly > 6) return false;
  // outer ring filled, gap, inner 3x3 filled
  if (lx === 0 || lx === 6 || ly === 0 || ly === 6) return true;
  if (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4) return true;
  return false;
}

export const FakeQR = memo(function FakeQR({
  seed,
  size = 168,
}: {
  seed: string;
  size?: number;
}) {
  const cell = size / SIZE;
  const state = { s: hash32(seed) || 1 };

  const cells: { x: number; y: number; on: boolean }[] = [];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      let on = false;
      // Finder patterns
      if (inFinder(x, y, 0, 0) || inFinder(x, y, SIZE - 7, 0) || inFinder(x, y, 0, SIZE - 7)) {
        on = true;
      } else if (isFinderArea(x, y)) {
        on = false; // quiet zone around finders
      } else if (x === 6 || y === 6) {
        // timing pattern
        on = (x + y) % 2 === 0;
      } else {
        on = nextRand(state) > 0.52;
      }
      cells.push({ x, y, on });
    }
  }

  return (
    <div
      className="rounded-lg p-3 border border-gray-200 bg-white"
      style={{ width: size + 24, height: size + 24 }}
      aria-hidden
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        shapeRendering="crispEdges"
      >
        {cells
          .filter((c) => c.on)
          .map((c) => (
            <rect
              key={`${c.x}-${c.y}`}
              x={c.x}
              y={c.y}
              width={1}
              height={1}
              fill="#0A0B0E"
            />
          ))}
      </svg>
      {/* size used by parent only — keep cell math here */}
      <span className="hidden">{cell}</span>
    </div>
  );
});

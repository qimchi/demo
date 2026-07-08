"use client";

// Real, scannable QR — rendered in the "dotted" style (circular data modules +
// rounded finder eyes + a center brand tile), like Base / WalletConnect codes.
// Matrix comes from `qrcode` (level H so the center logo doesn't break scans).
// Same export name/signature as before, so every caller upgrades for free.

import { memo, useMemo } from "react";
import QRCode from "qrcode";
import { StableyardStar } from "@/components/icons";

function useMatrix(value: string) {
  return useMemo(() => {
    try {
      const qr = QRCode.create(value || " ", { errorCorrectionLevel: "H" });
      const size = qr.modules.size;
      const get = (r: number, c: number) => qr.modules.get(r, c) === 1;
      return { size, get };
    } catch {
      return { size: 0, get: () => false };
    }
  }, [value]);
}

export const FakeQR = memo(function FakeQR({
  seed,
  size = 168,
  fgColor = "#0A0B0E",
  bgColor = "#FFFFFF",
  logo,
  quiet = true,
}: {
  seed: string;
  size?: number;
  fgColor?: string;
  bgColor?: string;
  /** Center tile: an image src, and/or the tile background. Defaults to a
   *  Stableyard star on an ink tile. */
  logo?: { src?: string; bg?: string; size?: number };
  quiet?: boolean;
}) {
  const { size: n, get } = useMatrix(seed);

  const code = useMemo(() => {
    if (!n) return null;
    const dots: React.ReactNode[] = [];
    // Center logo excavation window (in module units).
    const logoUnits = Math.round(n * 0.26);
    const lo = Math.floor((n - logoUnits) / 2);
    const hi = lo + logoUnits;

    const inFinder = (r: number, c: number) =>
      (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
    const inLogo = (r: number, c: number) =>
      r >= lo - 1 && r < hi + 1 && c >= lo - 1 && c < hi + 1;

    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (inFinder(r, c) || inLogo(r, c)) continue;
        if (get(r, c)) {
          dots.push(
            <circle key={`${r}-${c}`} cx={c + 0.5} cy={r + 0.5} r={0.42} fill={fgColor} />,
          );
        }
      }
    }

    // Rounded finder eye at (fx,fy) in module coords.
    const eye = (fx: number, fy: number, key: string) => (
      <g key={key}>
        <rect x={fx} y={fy} width={7} height={7} rx={2.1} fill={fgColor} />
        <rect x={fx + 1} y={fy + 1} width={5} height={5} rx={1.5} fill={bgColor} />
        <rect x={fx + 2} y={fy + 2} width={3} height={3} rx={1} fill={fgColor} />
      </g>
    );

    return (
      <svg width={size} height={size} viewBox={`0 0 ${n} ${n}`} shapeRendering="geometricPrecision" role="img" aria-label="Payment QR code">
        <rect x={0} y={0} width={n} height={n} fill={bgColor} />
        {dots}
        {eye(0, 0, "tl")}
        {eye(n - 7, 0, "tr")}
        {eye(0, n - 7, "bl")}
      </svg>
    );
  }, [n, get, fgColor, bgColor, size]);

  const tileSize = logo?.size ?? Math.round(size * 0.22);

  const inner = (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      {code}
      {/* center brand tile */}
      <span
        className="absolute rounded-[26%] flex items-center justify-center"
        style={{
          width: tileSize,
          height: tileSize,
          background: logo?.bg ?? "#0A0B0E",
          boxShadow: `0 0 0 3px ${bgColor}`,
        }}
      >
        {logo?.src ? (
          <img src={logo.src} alt="" style={{ width: tileSize * 0.62, height: tileSize * 0.62, objectFit: "contain" }} />
        ) : (
          <StableyardStar size={Math.round(tileSize * 0.66)} color="transparent" />
        )}
      </span>
    </div>
  );

  if (!quiet) return inner;

  return (
    <div
      className="rounded-2xl p-3.5"
      style={{
        background: bgColor,
        boxShadow: "0 1px 2px rgba(16,24,40,0.04), 0 12px 34px -14px rgba(16,24,40,0.22)",
        border: "1px solid #EDEFF3",
        width: size + 28,
        height: size + 28,
      }}
    >
      {inner}
    </div>
  );
});

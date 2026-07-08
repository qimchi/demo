import { StableyardStar } from "@/components/icons";

// A Stableyard-branded payment card — the tactile object at the center of the
// "Tap to Settled" demo. Dark charcoal with an EMV chip, contactless glyph,
// wordmark, and a soft sheen so it reads like a real premium metal card.
export function BrandedCard({
  width = 244,
  holder = "CARDHOLDER",
  last4 = "4972",
  network = "USDT",
}: {
  width?: number;
  holder?: string;
  last4?: string;
  network?: string;
}) {
  const height = Math.round((width * 158) / 244);
  return (
    <div
      className="relative overflow-hidden text-white select-none"
      style={{
        width,
        height,
        borderRadius: Math.round(width * 0.072),
        backgroundImage:
          "radial-gradient(120% 120% at 12% 8%, #2A2E37 0%, #16181D 46%, #0B0C10 100%)",
        boxShadow:
          "0 1px 1px rgba(255,255,255,0.08) inset, 0 22px 40px -20px rgba(0,0,0,0.7), 0 6px 14px -8px rgba(0,0,0,0.5)",
      }}
    >
      {/* Diagonal sheen */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(115deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 30%, rgba(255,255,255,0) 62%, rgba(255,255,255,0.06) 100%)",
        }}
      />

      {/* Top row: chip + contactless / wordmark */}
      <div className="absolute inset-0 p-[7%] flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            {/* EMV chip */}
            <span
              className="block"
              style={{
                width: width * 0.15,
                height: width * 0.11,
                borderRadius: 5,
                backgroundImage:
                  "linear-gradient(135deg, #F4D27A 0%, #C79A3E 48%, #E7C572 100%)",
                boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.15)",
              }}
            />
            {/* Contactless waves */}
            <svg
              width={width * 0.075}
              height={width * 0.11}
              viewBox="0 0 14 20"
              fill="none"
              aria-hidden
              className="opacity-90"
            >
              <path
                d="M2 4a10 10 0 010 12M6 2a15 15 0 010 16M10 0.5a20 20 0 010 19"
                stroke="#fff"
                strokeWidth="1.5"
                strokeLinecap="round"
                fill="none"
                opacity="0.85"
              />
            </svg>
          </div>
          <span
            className="font-semibold tracking-tight opacity-95"
            style={{ fontSize: Math.max(11, width * 0.058) }}
          >
            stableyard
          </span>
        </div>

        {/* Bottom row: holder / last4 / star mark */}
        <div className="flex items-end justify-between">
          <div className="flex flex-col gap-1">
            <span
              className="font-mono tracking-[0.18em] opacity-90"
              style={{ fontSize: Math.max(10, width * 0.05) }}
            >
              ••••&nbsp;{last4}
            </span>
            <span
              className="uppercase tracking-[0.14em] text-white/55 font-medium"
              style={{ fontSize: Math.max(7, width * 0.036) }}
            >
              {holder} · {network}
            </span>
          </div>
          <StableyardStar size={Math.round(width * 0.13)} color="#ffffff22" />
        </div>
      </div>
    </div>
  );
}

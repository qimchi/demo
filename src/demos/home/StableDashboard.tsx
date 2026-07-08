"use client";

import { createContext, useContext, useRef, useState } from "react";
import { PALETTE } from "@/lib/palette";
import { BRAND, SHADOW } from "@/lib/tokens";
import { Pill } from "@/components/ui/Pill";
import { TokenIcon } from "@/components/ui/TokenIcon";
import { StableyardMark } from "@/components/icons";

/**
 * Live Stableyard merchant dashboard mock — single-viewport static product
 * shot. No scroll, no cropping. Everything visible above the fold.
 */

type PaymentDetail = {
  id: string;
  customer: string;
  token: { symbol: string; network: string };
  amount: string;
  net: string;
  status: "SETTLED" | "REFUNDED";
  time: string;
};

const SelectionContext = createContext<{
  open: (p: PaymentDetail) => void;
}>({ open: () => {} });

export default function StableDashboard() {
  const [selected, setSelected] = useState<PaymentDetail | null>(null);
  return (
    <SelectionContext.Provider value={{ open: setSelected }}>
      <div
        className="relative flex h-full w-full bg-white text-gray-900 antialiased overflow-hidden"
        style={{ fontFamily: "Inter, system-ui, sans-serif" }}
      >
        <Sidebar />
        <Main />
        {selected && (
          <PaymentSheet payment={selected} onClose={() => setSelected(null)} />
        )}
      </div>
    </SelectionContext.Provider>
  );
}

/* ─────────── SIDEBAR ─────────── */

function Sidebar() {
  return (
    <aside
      className="w-[240px] flex-shrink-0 border-r border-gray-200 flex flex-col h-full"
      style={{ background: "#FAFAFB" }}
    >
      <div className="px-4 pt-3 pb-4 shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#FF5F56" }} />
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#FFBD2E" }} />
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#27C93F" }} />
        </div>
        <div className="mt-6 font-semibold text-gray-900 tracking-tight flex items-center gap-2 text-[15px]">
          <StableyardMark size={20} />
          stableyard
        </div>
      </div>

      <div className="flex-1 px-2 py-2 flex flex-col gap-0.5 overflow-hidden">
        <NavLabel>Main Menu</NavLabel>
        <NavItem active label="Overview" icon={<IconHome />} />
        <NavItem label="Wallet" icon={<IconWallet />} />
        <NavItem label="Payments" icon={<IconReceipt />} count={6} countTone="rose" />
        <NavItem label="Refunds" icon={<IconRefund />} />

        <NavLabel>Analytics</NavLabel>
        <NavItem label="Reports" icon={<IconPie />} />
        <NavItem label="Settlements" icon={<IconStack />} count={2} countTone="rose" />
        <NavItem label="Customers" icon={<IconUser />} />

        <NavLabel>Others</NavLabel>
        <NavItem label="Settings" icon={<IconCog />} />
        <NavItem label="Help Center" icon={<IconHelp />} />
      </div>

      <div className="px-3 pb-2 shrink-0">
        <button
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg bg-white border border-gray-200 text-left"
          style={{ boxShadow: SHADOW.subtle }}
        >
          <span
            aria-hidden
            className="w-7 h-7 rounded-md flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0"
            style={{ background: BRAND.blue }}
          >
            A
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] text-gray-500 leading-none">Workspace</span>
            <span className="block text-[13px] font-semibold text-gray-900 leading-tight mt-0.5 truncate">
              Acme Corp
            </span>
          </span>
          <svg className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 6l3-3 3 3M5 10l3 3 3-3" />
          </svg>
        </button>
      </div>

      <div className="px-5 py-3 border-t border-gray-100 shrink-0 flex items-center gap-2 text-[11px] text-gray-500">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
        </span>
        API · Operational
        <span className="ml-auto text-gray-400 font-mono">v1.4.2</span>
      </div>
    </aside>
  );
}

function NavLabel({ children }: { children: string }) {
  return (
    <div className="text-[10px] uppercase font-medium text-gray-400 tracking-wider mt-4 mb-1 px-3">
      {children}
    </div>
  );
}

function NavItem({
  active,
  label,
  icon,
  count,
  countTone = "gray",
}: {
  active?: boolean;
  label: string;
  icon: React.ReactNode;
  count?: number;
  countTone?: "gray" | "rose";
}) {
  return (
    <a
      className={`relative flex items-center justify-between gap-3 px-2.5 py-2 text-[13px] rounded-lg transition-colors cursor-pointer ${
        active ? "bg-white text-gray-900 font-semibold border border-gray-200" : "text-gray-600 hover:bg-white/60"
      }`}
      style={active ? { boxShadow: SHADOW.subtle } : undefined}
    >
      <span className="flex items-center gap-2.5">
        <span className={`w-4 h-4 flex-shrink-0 ${active ? "text-gray-900" : "text-gray-500"}`}>
          {icon}
        </span>
        {label}
      </span>
      {count !== undefined && (
        <span
          className={`py-0.5 px-2 rounded-full text-[10px] font-semibold ${
            countTone === "rose" ? "bg-rose-500 text-white" : "bg-gray-200 text-gray-600"
          }`}
        >
          {count}
        </span>
      )}
    </a>
  );
}

/* ─────────── MAIN ─────────── */

function Main() {
  return (
    <main className="flex-1 flex flex-col min-w-0 bg-white relative overflow-hidden">
      <header className="h-14 border-b border-gray-100 flex items-center justify-between px-6 bg-white shrink-0">
        <div className="relative w-56">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-4 w-4 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <input
            readOnly
            className="block w-full pl-9 pr-3 py-1.5 border border-gray-200 rounded-lg text-sm placeholder-gray-400 bg-gray-50"
            placeholder="Search payments…"
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-500">Last 30 days</span>
          <div className="flex items-center p-0.5 bg-gray-100 rounded-full border border-gray-200">
            <button className="px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-white text-gray-900 border border-gray-200/50">
              Live
            </button>
            <button className="px-2.5 py-0.5 text-[11px] font-medium rounded-full text-gray-500">
              Sandbox
            </button>
          </div>
          <button
            aria-label="Account menu"
            className="relative w-8 h-8 rounded-full border border-white overflow-hidden flex-shrink-0"
            style={{
              background: PALETTE.olive,
              boxShadow: "0 0 0 1px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.06)",
            }}
          >
            <span aria-hidden style={{ position: "absolute", top: 5, left: "50%", transform: "translateX(-50%)", width: 11, height: 11, borderRadius: "50%", background: "#F5E6C8" }} />
            <span aria-hidden style={{ position: "absolute", bottom: -4, left: "50%", transform: "translateX(-50%)", width: 22, height: 14, borderRadius: "50% 50% 0 0", background: "#F5E6C8" }} />
            <span aria-hidden className="absolute" style={{ bottom: 0, right: 0, width: 9, height: 9, borderRadius: "50%", background: "#10B981", boxShadow: "0 0 0 1.5px #fff" }} />
          </button>
        </div>
      </header>

      <div className="flex-1 px-6 py-5 flex flex-col gap-5 overflow-hidden">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold tracking-tight text-gray-900">Overview</h1>
          <span className="text-xs text-gray-500">Every payment settles instantly. Refunds are one click.</span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <KpiCard label="Sales Revenue" value="$1,240,500" delta="+25%" deltaTone="up"
            bars={[28,22,30,35,26,40,38,32,45,42,36,50,46,40,55,60,52,58,65,60,70,76,68,78,82,90,86,95]} />
          <KpiCard label="Refunds Issued" value="$12,310" delta="-5%" deltaTone="down"
            bars={[22,18,26,24,20,28,25,30,22,26,20,24,28,22,18,26,22,16,24,20,18,14,22,18,12,16,14,18]} />
          <KpiCard label="Net Received" value="$1,228,095" delta="+20%" deltaTone="up"
            bars={[30,26,34,28,36,32,40,36,44,38,48,42,50,46,56,50,60,54,64,58,70,65,76,70,82,76,88,92]} />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2 bg-white border border-gray-200 rounded-lg flex flex-col" style={{ boxShadow: SHADOW.card }}>
            <div className="px-4 py-2.5 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900 text-sm">Analysis</h2>
              <div className="flex items-center gap-2 text-[10px] text-gray-500">
                <button className="p-1 rounded-md hover:bg-gray-50" aria-label="Table">
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" className="w-3.5 h-3.5"><rect x="2" y="2" width="12" height="12" rx="1.5"/><path d="M2 6h12M2 10h12M6 2v12M10 2v12"/></svg>
                </button>
                <button className="p-1 rounded-md hover:bg-gray-50" aria-label="Expand">
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" className="w-3.5 h-3.5"><path d="M3 6V3h3M13 6V3h-3M3 10v3h3M13 10v3h-3"/></svg>
                </button>
                <button className="p-1 rounded-md hover:bg-gray-50" aria-label="Download">
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" className="w-3.5 h-3.5"><path d="M8 2v8m0 0l-3-3m3 3l3-3M3 13h10"/></svg>
                </button>
                <span className="px-1.5 py-0.5 bg-gray-100 text-gray-900 rounded-md border border-gray-200/50 ml-1">This week ▾</span>
              </div>
            </div>
            <div className="px-4 pt-3 pb-1 flex items-baseline gap-2">
              <span className="text-lg font-semibold text-gray-900 tracking-tight">$24,180</span>
              <span className="text-[11px] text-gray-500">Earned this week</span>
              <span className="text-[11px] font-medium text-emerald-600">+18%</span>
              <span className="text-[10px] text-gray-400">WoW</span>
            </div>
            <div className="px-2 pb-2 flex-1 min-h-0"><AnalysisChart /></div>
          </div>

          <div className="col-span-1 bg-white border border-gray-200 rounded-lg flex flex-col" style={{ boxShadow: SHADOW.card }}>
            <div className="px-4 py-2.5 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 text-sm">Sales</h3>
              <span className="text-[10px] text-gray-500 px-1.5 py-0.5 bg-gray-100 rounded-md border border-gray-200/50">Today ▾</span>
            </div>
            <div className="px-4 flex flex-col flex-1 min-h-0 divide-y divide-gray-100 overflow-hidden">
              <SaleRow num="8492" when="Now" status="settled" tokenSymbol="PYUSD" amount="17.76" />
              <SaleRow num="8471" when="4:30 PM" tokenSymbol="USDT" amount="19.67" />
              <SaleRow num="8403" when="4:28 PM" tokenSymbol="USDG" amount="54.20" />
              <SaleRow num="8377" when="4:11 PM" tokenSymbol="USDC" amount="78.82" />
              <SaleRow num="8329" when="3:54 PM" tokenSymbol="USDCx" amount="120.00" />
            </div>
            <div className="px-4 py-2.5 border-t border-gray-100">
              <button className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[11px] font-medium text-gray-700 hover:bg-gray-50">
                View all
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3"><path d="M6 4l4 4-4 4"/></svg>
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden flex-1 flex flex-col min-h-0" style={{ boxShadow: SHADOW.card }}>
          <div className="px-4 py-2.5 border-b border-gray-100 flex items-center justify-between bg-white">
            <h2 className="font-semibold text-gray-900 text-sm">Recent Payments</h2>
            <div className="flex items-center gap-1.5 text-[11px] text-gray-600">
              <button className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-gray-200 bg-white hover:bg-gray-50" style={{ boxShadow: SHADOW.subtle }}>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5"><path d="M2 3h12l-4.5 5.5v4l-3 1.5v-5.5L2 3z"/></svg>
                Filter
              </button>
              <button className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-gray-200 bg-white hover:bg-gray-50" style={{ boxShadow: SHADOW.subtle }}>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5"><path d="M8 2v8m0 0l-3-3m3 3l3-3M3 13h10"/></svg>
                Export
              </button>
            </div>
          </div>
          <div className="flex-1 min-h-0 overflow-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-200">
                  <Th>Time</Th><Th>Payment ID</Th><Th>Customer</Th><Th>Source</Th>
                  <Th align="right">Amount</Th><Th align="right">Net</Th><Th>Status</Th><Th align="right">Action</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                <Row time="10:42 AM" id="pay_9x8f…2a1" customer="qimchi@dope" token={{symbol:"USDCx",network:"MOVE"}} amount="$450.00" net="$445.50" status="SETTLED" action="receipt" highlighted />
                <Row time="10:38 AM" id="pay_4t1k…9w2" customer="0x71C7…C8976F" token={{symbol:"USDC",network:"Base"}} amount="$78.20" net="$77.42" status="SETTLED" action="receipt" />
                <Row time="10:31 AM" id="pay_7b2m…8c4" customer="TKzxR9PpQ…f8WmH2" token={{symbol:"USDT",network:"Tron"}} amount="$1,200.00" net="$1,188.00" status="SETTLED" action="receipt" />
                <Row time="10:14 AM" id="pay_2v6x…0p3" customer="riya@dashx" token={{symbol:"USDG",network:"Ethereum"}} amount="$316.40" net="$313.24" status="SETTLED" action="receipt" />
                <Row time="09:52 AM" id="pay_8k2l…3n9" customer="7xKy2R…WqF8nM" token={{symbol:"PYUSD",network:"Solana"}} amount="$2,450.00" net="$2,425.50" status="SETTLED" action="refund" />
                <Row time="09:41 AM" id="pay_3m9x…1q7" customer="charlie.d@studio.co" token={{symbol:"USDC",network:"Ethereum"}} amount="$85.50" net="$84.65" status="SETTLED" action="receipt" />
                <Row time="09:18 AM" id="pay_5y4n…7r2" customer="0x9aB3…4D27e1" token={{symbol:"USDT",network:"Polygon"}} amount="$540.00" net="$534.60" status="SETTLED" action="receipt" />
                <Row time="08:54 AM" id="pay_1f7q…6e8" customer="0x4a1b2c4d…f9d8e0a1" token={{symbol:"USDCx",network:"MOVE"}} amount="$1,890.00" net="$1,871.10" status="REFUNDED" action="receipt" />
                <Row time="08:32 AM" id="pay_6h3w…2t5" customer="9HnKp4xM…RtVw3Q" token={{symbol:"USDC",network:"Solana"}} amount="$245.75" net="$243.29" status="SETTLED" action="receipt" />
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}

/* ─────────── small bits ─────────── */

function Th({ children, align }: { children: React.ReactNode; align?: "right" }) {
  return (
    <th className={`px-4 py-2 text-[10px] font-semibold text-gray-500 uppercase tracking-wider ${align === "right" ? "text-right" : ""}`}>
      {children}
    </th>
  );
}

function KpiCard({ label, value, delta, deltaTone, bars }:
  { label: string; value: string; delta: string; deltaTone: "up" | "down"; bars: number[] }) {
  return (
    <div className="bg-white border border-gray-200 rounded-md px-4 py-3 relative flex items-center justify-between gap-3" style={{ boxShadow: SHADOW.card }}>
      <div className="min-w-0">
        <div className="text-[11px] text-gray-500 font-medium">{label}</div>
        <div className="mt-1 text-[19px] font-semibold text-gray-900 tracking-tight leading-tight">{value}</div>
        <div className="mt-1 flex items-center gap-1.5">
          <span className={`text-[11px] font-semibold ${deltaTone === "up" ? "text-emerald-600" : "text-rose-600"}`}>{delta}</span>
          <span className="text-[10px] text-gray-400">Last 30 days</span>
        </div>
      </div>
      <div className="flex items-end gap-[2px] h-12 w-[150px] flex-shrink-0">
        {bars.map((h, i) => (
          <div key={i} className="flex-1 rounded-[1px]"
            style={{ background: i >= bars.length - 4 ? BRAND.blue : "#9CA3AF",
                     opacity: i >= bars.length - 4 ? 1 : 0.55,
                     height: `${Math.max(h, 6)}%` }} />
        ))}
      </div>
    </div>
  );
}

function AnalysisChart() {
  const data = [2.4, 3.1, 4.6, 3.8, 5.2, 1.9, 3.2];
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const max = 6, w = 600, h = 200, padL = 36, padR = 12, padT = 14, padB = 22;
  const innerW = w - padL - padR, innerH = h - padT - padB;
  const points = data.map((v, i) => {
    const x = padL + (i / (data.length - 1)) * innerW;
    const y = padT + innerH - (v / max) * innerH;
    return [x, y] as const;
  });
  const line = points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ");
  const area = `${line} L${points[points.length - 1][0]},${padT + innerH} L${points[0][0]},${padT + innerH} Z`;
  const yTicks = [0, 1, 2, 3, 4, 5, 6];
  const svgRef = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  function onMove(e: React.MouseEvent<SVGSVGElement>) {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const localX = ((e.clientX - rect.left) / rect.width) * w;
    if (localX < padL || localX > w - padR) { setHover(null); return; }
    const idx = Math.round(((localX - padL) / innerW) * (data.length - 1));
    setHover(Math.max(0, Math.min(data.length - 1, idx)));
  }

  const hovered = hover !== null ? points[hover] : null;
  const fmt = (v: number) => `$${(v * 1000).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

  return (
    <svg ref={svgRef} viewBox={`0 0 ${w} ${h}`} className="w-full h-full cursor-crosshair" preserveAspectRatio="none"
      onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
      <defs>
        <linearGradient id="sy-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={BRAND.blue} stopOpacity="0.18" />
          <stop offset="100%" stopColor={BRAND.blue} stopOpacity="0" />
        </linearGradient>
      </defs>
      {yTicks.map((t) => {
        const y = padT + innerH - (t / max) * innerH;
        return (
          <g key={t}>
            <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#F3F4F6" strokeWidth="1" />
            <text x={padL - 6} y={y + 3} fontSize="9" fill="#9CA3AF" textAnchor="end">${t}K</text>
          </g>
        );
      })}
      <path d={area} fill="url(#sy-area)" />
      <path d={line} fill="none" stroke={BRAND.blue} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
      {days.map((m, i) => {
        const x = padL + (i / (data.length - 1)) * innerW;
        return (
          <text key={m} x={x} y={h - 6} fontSize="9"
            fill={hover === i ? "#111827" : "#9CA3AF"}
            fontWeight={hover === i ? 600 : 400} textAnchor="middle">{m}</text>
        );
      })}
      {hovered && hover !== null && (
        <g>
          <line x1={hovered[0]} y1={padT} x2={hovered[0]} y2={padT + innerH} stroke={BRAND.blue} strokeWidth="1" strokeDasharray="3 3" opacity="0.5" />
          <circle cx={hovered[0]} cy={hovered[1]} r="6" fill={BRAND.blue} fillOpacity="0.18" />
          <circle cx={hovered[0]} cy={hovered[1]} r="3.2" fill={BRAND.blue} stroke="#fff" strokeWidth="1.2" />
          {(() => {
            const tipW = 90, tipH = 32, margin = 8, cx = hovered[0];
            const leftAligned = cx + tipW / 2 + margin > w - padR;
            const rightAligned = cx - tipW / 2 - margin < padL;
            const tipX = leftAligned ? cx - tipW - margin : rightAligned ? cx + margin : cx - tipW / 2;
            const tipY = Math.max(padT, hovered[1] - tipH - 10);
            return (
              <g>
                <rect x={tipX} y={tipY} width={tipW} height={tipH} rx="6" fill="#0A0B0E" fillOpacity="0.92" />
                <text x={tipX + 8} y={tipY + 13} fontSize="9" fill="#9CA3AF">{days[hover]}</text>
                <text x={tipX + 8} y={tipY + 25} fontSize="11" fill="#fff" fontWeight={600}>{fmt(data[hover])}</text>
              </g>
            );
          })()}
        </g>
      )}
    </svg>
  );
}

function SaleRow({ num, when, status, tokenSymbol, amount }:
  { num: string; when: string; status?: "settled"; tokenSymbol: string; amount: string }) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <span aria-hidden className="w-9 h-9 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-500 flex-shrink-0">
        <ReceiptIcon />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-semibold text-gray-900 leading-tight">Payment #{num}</div>
        <div className="text-[11px] text-gray-500 leading-tight mt-0.5 flex items-center gap-1">
          {when}
          {status === "settled" && (
            <svg viewBox="0 0 14 14" fill="none" className="w-3 h-3 text-emerald-500">
              <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.4" />
              <path d="M5 7.2l1.6 1.5L9.2 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <TokenIcon symbol={tokenSymbol} />
        <span className="text-[12px] font-semibold text-gray-900">
          {amount} <span className="text-gray-500 font-medium">{tokenSymbol}</span>
        </span>
      </div>
    </div>
  );
}

function ReceiptIcon() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5 text-gray-400 flex-shrink-0">
      <path d="M3.5 2h9v12l-1.5-1-1.5 1-1.5-1-1.5 1-1.5-1L3.5 14V2z" />
      <path d="M5.5 5.5h5M5.5 8h5M5.5 10.5h3" />
    </svg>
  );
}

function Row({ time, id, customer, token, amount, net, status, action, highlighted }:
  { time: string; id: string; customer: string; token: { symbol: string; network: string };
    amount: string; net: string; status: "SETTLED" | "REFUNDED"; action: "refund" | "receipt"; highlighted?: boolean }) {
  const statusTone = status === "SETTLED" ? "green" : "gray";
  const { open } = useContext(SelectionContext);
  const detail: PaymentDetail = { id, customer, token, amount, net, status, time };
  return (
    <tr onClick={() => open(detail)} className="cursor-pointer hover:bg-gray-50/80 transition-colors"
      style={{ background: highlighted ? `${BRAND.blueLight}55` : undefined }}>
      <td className="px-4 py-2.5 whitespace-nowrap text-gray-500">{time}</td>
      <td className="px-4 py-2.5 whitespace-nowrap font-medium text-gray-900">
        <span className="inline-flex items-center gap-2"><ReceiptIcon /><span className="font-mono">{id}</span></span>
      </td>
      <td className="px-4 py-2.5 whitespace-nowrap text-gray-600 truncate max-w-[180px]">{customer}</td>
      <td className="px-4 py-2.5 whitespace-nowrap text-gray-600">
        <span className="inline-flex items-center gap-1.5">
          <TokenIcon symbol={token.symbol} />
          <span className="font-medium text-gray-700">{token.symbol}</span>
          <span className="text-gray-400">({token.network})</span>
        </span>
      </td>
      <td className="px-4 py-2.5 whitespace-nowrap text-gray-900 font-medium text-right tabular-nums">{amount}</td>
      <td className="px-4 py-2.5 whitespace-nowrap text-gray-500 text-right tabular-nums">{net}</td>
      <td className="px-4 py-2.5 whitespace-nowrap"><Pill tone={statusTone}>{status}</Pill></td>
      <td className="px-4 py-2.5 whitespace-nowrap text-right">
        {action === "refund" ? (
          <button onClick={(e) => { e.stopPropagation(); open(detail); }}
            className="text-[11px] font-medium px-2 py-1 rounded-md border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 min-w-[64px]"
            style={{ boxShadow: SHADOW.subtle }}>Refund</button>
        ) : (
          <button onClick={(e) => { e.stopPropagation(); open(detail); }}
            className="text-[11px] font-medium px-2 py-1 rounded-md text-gray-500 hover:text-gray-700 min-w-[64px]">Receipt</button>
        )}
      </td>
    </tr>
  );
}

/* ─────────── Payment sheet (overlay with blurred backdrop) ─────────── */

function PaymentSheet({ payment, onClose }: { payment: PaymentDetail; onClose: () => void }) {
  const settled = payment.status === "SETTLED";
  return (
    <div className="absolute inset-0 z-30 flex justify-end">
      <button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-gray-900/15"
        style={{ backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)" }} />
      <aside className="relative h-full w-[420px] max-w-full bg-white border-l border-gray-200 flex flex-col overflow-hidden"
        style={{ boxShadow: SHADOW.drawer }}>
        <div className="h-14 border-b border-gray-100 flex items-center justify-between px-5 shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="font-semibold text-gray-900 text-sm">Payment details</h2>
            <Pill tone={settled ? "green" : "gray"}>{payment.status}</Pill>
          </div>
          <button aria-label="Close panel" onClick={onClose}
            className="w-7 h-7 rounded-md flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="w-4 h-4"><path d="M4 4l8 8M12 4l-8 8" /></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-5">
          <div>
            <p className="text-[11px] text-gray-500 font-mono mb-1">{payment.id}</p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-gray-900 tracking-tight tabular-nums">{payment.amount}</span>
              <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                <TokenIcon symbol={payment.token.symbol} />
                {payment.token.symbol} · {payment.token.network}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-gray-400">{payment.time} · today</p>
          </div>

          <div>
            <h3 className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider mb-3">Timeline</h3>
            <div className="relative pl-3 border-l-2 border-gray-100 ml-1.5 space-y-3">
              <SheetTimelineItem dotColor={BRAND.blue} title="Payment initiated" date={payment.time} />
              <SheetTimelineItem dotColor={BRAND.blue} title="Funds confirmed" date={`${payment.time} · +14s`} />
              <SheetTimelineItem dotColor={settled ? "#10B981" : "#9CA3AF"}
                title={settled ? "Settled to fiat" : "Refunded to customer"} date={`${payment.time} · +18s`} />
            </div>
          </div>

          <div>
            <h3 className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider mb-2">Breakdown</h3>
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden text-xs" style={{ boxShadow: SHADOW.subtle }}>
              <SheetBreakdownRow label="Payment Amount" value={payment.amount} />
              <SheetBreakdownRow label="Network Fee" value="$0.00" muted note="(Covered)" />
              <SheetBreakdownRow label="Processing Fee (1.0%)" value={`-${diffMoney(payment.amount, payment.net)}`} />
              <SheetBreakdownRow label="Net Received" value={payment.net} highlight />
            </div>
          </div>

          <div>
            <h3 className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider mb-2">Customer</h3>
            <div className="bg-white border border-gray-200 rounded-lg p-3 flex items-center gap-3" style={{ boxShadow: SHADOW.subtle }}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0" style={{ background: PALETTE.olive }}>
                {payment.customer.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-gray-900 truncate font-mono">{payment.customer}</p>
                <p className="text-[11px] text-gray-500">{idLabel(payment.customer)}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 py-4 border-t border-gray-100 shrink-0 flex gap-2">
          <button disabled={!settled} className="flex-1 py-2 rounded-lg text-xs font-semibold text-white"
            style={{ background: settled ? BRAND.blue : "#E5E7EB", color: settled ? "#fff" : "#9CA3AF", boxShadow: settled ? SHADOW.subtle : undefined }}>
            Issue Refund
          </button>
          <button className="flex-1 py-2 rounded-lg text-xs font-medium text-gray-700 border border-gray-200 hover:bg-gray-50">View Receipt</button>
        </div>
      </aside>
    </div>
  );
}

function SheetTimelineItem({ dotColor, title, date }: { dotColor: string; title: string; date: string }) {
  return (
    <div className="relative">
      <span className="absolute -left-[16px] top-1 w-2 h-2 rounded-full border-2 border-white" style={{ background: dotColor }} />
      <p className="text-xs font-medium text-gray-900">{title}</p>
      <p className="text-[10px] text-gray-400 mt-0.5">{date}</p>
    </div>
  );
}

function SheetBreakdownRow({ label, value, muted, note, highlight }:
  { label: string; value: string; muted?: boolean; note?: string; highlight?: boolean }) {
  return (
    <div className={`px-3 py-2 flex justify-between items-center ${highlight ? "bg-gray-50/60 border-t border-gray-100" : ""}`}>
      <span className={`text-xs ${highlight ? "font-semibold text-gray-900" : "text-gray-500"}`}>{label}</span>
      <span className={`text-xs tabular-nums ${highlight ? "font-semibold text-emerald-600" : muted ? "text-gray-400" : "text-gray-900 font-medium"}`}>
        {value} {note && <span className="text-[10px] text-gray-400">{note}</span>}
      </span>
    </div>
  );
}

function diffMoney(amount: string, net: string) {
  const a = Number(amount.replace(/[^0-9.-]/g, ""));
  const n = Number(net.replace(/[^0-9.-]/g, ""));
  return `$${(a - n).toFixed(2)}`;
}

function idLabel(c: string) {
  if (c.startsWith("0x")) return c.length > 30 ? "MOVE address" : "EVM address";
  if (/^[0-9a-fA-F-]{8,}$/.test(c)) return "UUID";
  if (c.includes("@")) return c.includes(".") ? "Email" : "Username";
  if (c.startsWith("T")) return "Tron address";
  return "Solana address";
}

/* ─────────── nav icons (dashboard's own) ─────────── */

const svgProps = {
  fill: "none", viewBox: "0 0 24 24", strokeWidth: 1.6, stroke: "currentColor",
  strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className: "w-4 h-4",
};

function IconHome()    { return <svg {...svgProps}><path d="M3.5 10.5L12 4l8.5 6.5V19a1.5 1.5 0 01-1.5 1.5h-3.5v-5h-7v5H5A1.5 1.5 0 013.5 19v-8.5z"/></svg>; }
function IconWallet()  { return <svg {...svgProps}><path d="M3.5 7.5h13a2 2 0 012 2v8a2 2 0 01-2 2h-12a1.5 1.5 0 01-1.5-1.5V7.5z"/><path d="M3.5 7.5V6a1.5 1.5 0 011.5-1.5h10A1.5 1.5 0 0116.5 6v1.5"/><path d="M16 13.5h2.5"/></svg>; }
function IconReceipt() { return <svg {...svgProps}><path d="M6 3.5h11v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L6 20.5v-17z"/><path d="M9 8h5M9 11.5h5M9 15h3"/></svg>; }
function IconRefund()  { return <svg {...svgProps}><path d="M4.5 11a7.5 7.5 0 0113.7-4.2"/><path d="M19.5 13a7.5 7.5 0 01-13.7 4.2"/><path d="M14 6.5h4.5V2M10 17.5H5.5V22"/></svg>; }
function IconPie()     { return <svg {...svgProps}><path d="M12 3.5v8.5h8.5A8.5 8.5 0 1112 3.5z"/><path d="M14 3.7A8.5 8.5 0 0120.3 10H14V3.7z"/></svg>; }
function IconStack()   { return <svg {...svgProps}><ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v6c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6"/><path d="M5 12v6c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-6"/></svg>; }
function IconUser()    { return <svg {...svgProps}><circle cx="12" cy="8" r="3.5"/><path d="M5.5 19.5a6.5 6.5 0 0113 0"/></svg>; }
function IconCog()     { return <svg {...svgProps}><circle cx="12" cy="12" r="2.6"/><path d="M19.5 12a7.5 7.5 0 00-.1-1.3l1.7-1.3-1.6-2.7-2 .7a7.4 7.4 0 00-2.3-1.3L14.8 4h-3.2l-.4 2.1A7.4 7.4 0 008.9 7.4l-2-.7-1.6 2.7 1.7 1.3a7.5 7.5 0 000 2.6L5.3 14.6l1.6 2.7 2-.7a7.4 7.4 0 002.3 1.3l.4 2.1h3.2l.4-2.1a7.4 7.4 0 002.3-1.3l2 .7 1.6-2.7-1.7-1.3a7.5 7.5 0 00.1-1.3z"/></svg>; }
function IconHelp()    { return <svg {...svgProps}><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 015 0c0 1.5-2.5 1.8-2.5 3.5"/><circle cx="12" cy="16.5" r="0.5" fill="currentColor"/></svg>; }

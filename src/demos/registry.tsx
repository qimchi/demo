import type { ComponentType } from "react";
import {
  DashboardIcon,
  ShopIcon,
  PosIcon,
  DepositIcon,
  AcceptanceIcon,
  WidgetsIcon,
  TapIcon,
} from "@/components/icons";

export type ModuleId =
  | "dashboard"
  | "tap-to-settle"
  | "popx"
  | "popx-pos"
  | "deposits"
  | "live-deposit"
  | "acceptance"
  | "widgets";

export type ModuleStatus = "interactive" | "preview";

export type ModuleMeta = {
  id: ModuleId;
  /** URL path; nav uses next/link with this directly. */
  path: string;
  /** Short label shown in the sidebar rail. */
  label: string;
  /** Full title used on the hub card and module page. */
  title: string;
  /** One-line description used on the hub card. */
  description: string;
  /** "Interactive" = real state machine. "Preview" = static placeholder. */
  status: ModuleStatus;
  /** Icon used on the hub card and the sidebar rail. */
  icon: ComponentType<{ size?: number; className?: string }>;
};

export const MODULES: readonly ModuleMeta[] = [
  {
    id: "dashboard",
    path: "/dashboard",
    label: "Dashboard",
    title: "Merchant Dashboard",
    description:
      "View activity, balances, settlement health, and recent payment events.",
    status: "interactive",
    icon: DashboardIcon,
  },
  {
    id: "tap-to-settle",
    path: "/tap-to-settle",
    label: "Tap to Settle",
    title: "Tap to Settled",
    description:
      "A card tap becomes a stablecoin transfer and a next-day bank payout — watch a live transaction settle end to end.",
    status: "interactive",
    icon: TapIcon,
  },
  {
    id: "popx",
    path: "/popx",
    label: "PopX Online",
    title: "PopX Online Store",
    description:
      "How an app takes payment end-to-end — Stableyard plugged into a real-looking PopX checkout.",
    status: "interactive",
    icon: ShopIcon,
  },
  {
    id: "popx-pos",
    path: "/popx-pos",
    label: "PopX In-Store",
    title: "PopX In-Store",
    description:
      "Cart on the cashier side, customer pays by QR, prints a clean settled receipt.",
    status: "interactive",
    icon: PosIcon,
  },
  {
    id: "deposits",
    path: "/deposits",
    label: "Deposits",
    title: "Pay by Deposit Address",
    description:
      "Generate a deposit QR, detect payment, and issue a receipt.",
    status: "interactive",
    icon: DepositIcon,
  },
  {
    id: "live-deposit",
    path: "/live-deposit",
    label: "Live Deposit",
    title: "Deposit USDCx on Movement",
    description:
      "A live deposit flow powered by the Stableyard widget — pay from any wallet, settle as USDCx on Movement.",
    status: "interactive",
    icon: DepositIcon,
  },
  {
    id: "acceptance",
    path: "/acceptance",
    label: "Acceptance",
    title: "Stablecoin Acceptance",
    description:
      "Drop stablecoin acceptance into an existing merchant checkout — pay by card or by USDC via the live Stableyard widget.",
    status: "interactive",
    icon: AcceptanceIcon,
  },
  {
    id: "widgets",
    path: "/widgets",
    label: "Agentic",
    title: "Agentic Commerce",
    description:
      "Spin up a customer-facing payment widget in three Stableyard SDK calls.",
    status: "interactive",
    icon: WidgetsIcon,
  },
];

export function getModule(id: ModuleId): ModuleMeta {
  const m = MODULES.find((x) => x.id === id);
  if (!m) throw new Error(`Unknown module id: ${id}`);
  return m;
}

export function moduleByPath(pathname: string | null): ModuleMeta | null {
  if (!pathname) return null;
  return MODULES.find((m) => pathname === m.path || pathname.startsWith(`${m.path}/`)) ?? null;
}

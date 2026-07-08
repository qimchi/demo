# Stableyard · Interactive Demo Suite

Sales-call demo playground for Stableyard. Pure UI — no backend, no real
payments. The app starts as a clean **demo hub** at `/`. Each module
opens at its own route and runs inside a shared sidebar shell.

## Run locally

```bash
npm install   # already done if you scaffolded
npm run dev
```

Open http://localhost:3000 (or whichever port Next reports — 3001 if
3000 is in use).

## How it's structured

| Route          | Status        | What it shows |
|----------------|---------------|---------------|
| `/`            | Hub           | Module chooser. No sidebar. |
| `/dashboard`   | Interactive   | Full Stableyard merchant dashboard. |
| `/popx`        | Interactive   | PopX online store + checkout + Stableyard payment widget end-to-end. |
| `/popx-pos`    | Interactive   | PopX in-store register: cashier cart + customer-facing QR + ticket receipt. |
| `/deposits`    | Interactive   | Pay on Address — generate, await, confirm, settle. |
| `/acceptance`  | Preview       | Coming-soon placeholder. |
| `/widgets`     | Preview       | Coming-soon placeholder. |

Module pages share a slim left sidebar with a **Back to hub** arrow at
the top, one entry per module (active route highlighted via
`aria-current="page"`), and a **Speed** toggle (Normal / Fast — halves
all state-machine timers) pinned at the bottom.

A floating **Restart** pip appears bottom-right inside any interactive
scene. Clicking it remounts the active scene component (key bump in the
page-level wrapper).

## PopX demos — the narrative

The PopX demo lands directly on the checkout view. Click `Proceed To
Pay` → the Stableyard `PaymentIntro` modal opens with three paths:

1. **Pay with Dope** — primary CTA, uses the real `/DopeIcon.svg` mark.
   Simulates a 1-tap wallet flow → settled → receipt.
2. **Pay on address** — token + network selection (USDC / USDT / USDCx
   on Movement / Base / Polygon) → QR + countdown → waiting →
   confirming → settled → receipt.
3. **Connect wallet** — picker for MetaMask / Phantom / Coinbase /
   Rainbow. Pick one, watch the brand-coloured pulse approve the
   transaction, then settle to the receipt.

Header back-arrow returns to the previous step; `Return to store`
closes the modal at the receipt.

The in-store version flips it: cashier sees the cart on the left, the
customer-facing terminal on the right shows the live token/network,
generates a QR on `Charge`, and prints a ticket-style receipt once
funds settle.

Both flows reuse:
- `TokenNetworkSelector` — chips for USDC/USDT/USDCx × Movement/Base/Polygon
- `StablecoinPayment` — QR + countdown + waiting → confirming → settled
- `Receipt` — `card` variant for the modal, `ticket` variant for the POS
- `products.ts` — three mock items (MOVEUS plush blind box, sticker pack, hoodie)

## Where to edit

```
src/
  app/
    layout.tsx                 # html/body shell + Inter font
    globals.css                # Tailwind v4 + brand defaults
    page.tsx                   # Hub (route /)
    (modules)/                 # Route group — shared layout for module pages
      layout.tsx               # Mounts <ModuleShell> (sidebar + DemoProvider)
      dashboard/page.tsx
      popx/page.tsx            # → src/demos/popx/store/StorePage
      popx-pos/page.tsx        # → src/demos/popx/pos/PosPage
      deposits/page.tsx
      acceptance/page.tsx
      widgets/page.tsx
  components/
    hub/                       # HubPage + ModuleCard
    demo-shell/
      ModuleShell.tsx          # client wrapper that mounts sidebar + provider
      Sidebar.tsx              # slim icon rail; usePathname-driven active state
      MobileBar.tsx            # mobile-only top bar with module dropdown
      SpeedToggle.tsx
      RestartFAB.tsx           # bottom-right restart pip used by interactive pages
    ui/                        # Pill, TokenIcon, NetworkIcon, Button
    icons.tsx                  # all SVG icons used in nav, hub, scenes
  context/DemoContext.tsx      # speed state — provided by <ModuleShell>
  data/
    tokens.ts                  # USDC/USDT/etc — symbol → logo + style
    networks.ts                # Base/Ethereum/etc — id → logo + confirm time
  demos/
    registry.tsx               # SINGLE source of truth: 6 modules + paths + status + icons
    home/StableDashboard.tsx   # Merchant Dashboard
    deposits/DepositsScene.tsx # Pay-on-Address state machine
    popx/
      shared/                  # PopXLogo/Header/Footer/StepIndicator/PaymentModal/Receipt etc.
      store/StorePage.tsx      # /popx
      pos/PosPage.tsx          # /popx-pos
    placeholders/ComingSoon.tsx
    components/FakeQR.tsx      # Decorative QR — deterministic, doesn't decode
  lib/
    palette.ts                 # accent colors (avatars/illustrations)
    tokens.ts                  # BRAND, SHADOW, RADIUS, EASE, POPX
  utils/timing.ts              # speed-aware wait(ms, speed, signal)
```

### Adjusting demo timings

Each scene drives its own state machine via `wait(ms, speed)` from
`@/utils/timing`. Search for `wait(` in the scene file and bump
numbers. Fast mode automatically halves them.

### Adjusting copy

The hub blurb and per-module title/description live in
`src/demos/registry.tsx`. Each scene's headline/subtitle is at the top
of its scene file. PopX product names + prices are in
`src/demos/popx/shared/products.ts`.

### Adding a module

1. Create `src/app/(modules)/<id>/page.tsx`.
2. Append an entry to `MODULES` in `src/demos/registry.tsx`.
3. If interactive, wrap the scene in a small client page that owns
   `runId` and renders `<RestartFAB onRestart={...} />` alongside.

## Quality bar

- No real network calls. No analytics. No dev sliders.
- Every flow has: intro → interaction → confirmation → reset.
- Reuses `BRAND`, `SHADOW`, `Pill`, `TokenIcon` so scenes feel like one
  product. PopX-specific accents (yellow CTA, red total, black
  wordmark) are scoped to the PopX demos via the `POPX` token group.
- Light only — the dashboard hardcodes greys, so dark mode is a real
  refactor and intentionally out of scope.
- Designed for a 13-inch laptop and a projector. Avoid fixed pixel
  widths in scenes; everything flows.

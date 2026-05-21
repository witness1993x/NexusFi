# Sprint 2 — Design Token Audit (DS-2 + DS-3 follow-up)

Generated 2026-05-22 on branch `feat/sprint-2-design-tokens`.
Companion to DS-1 (`packages/ui-base/src/tokens.json` + `globals.css`).

This file lists every hardcoded brand-lime (`#c7ff2e` / `#c8ff3d` / `#c7f25c`) and tailwind `red-*` / `green-*` chrome occurrence that was NOT touched in Sprint 2 batch (cap was 8 + 6 edits). Each row carries a recommended action so a follow-up sprint can run a mechanical sweep.

## Legend
- **Stay** — brand-load-bearing surface (logo, primary CTA, brand affordance). Migrate to `var(--aw-accent)` if hex; otherwise leave.
- **--brand-muted** — decorative chrome / soft chip / focus ring / status dot. Move to `--brand-muted`, `--brand-muted-strong`, or `--brand-muted-border`.
- **--semantic-up / --semantic-down** — positive/negative signaling.
- **--semantic-yes / --semantic-no** — predict-market YES / NO.
- **--semantic-long / --semantic-short** — perpetuals direction.
- **--semantic-bid / --semantic-ask** — order book sides.

---

## DS-2 brand-color follow-up (remaining `#c7ff2e` / `#C7FF2E` / `#c8ff3d` sites)

| file:line | classification | recommended token |
| --- | --- | --- |
| `apps/web/src/components/NewAppLayout.tsx:640` | brand active-state text | `var(--aw-accent)` |
| `apps/web/src/components/NewAppLayout.tsx:737` | brand active-state chip | `bg-[var(--brand-muted)] text-[var(--aw-accent)]` |
| `apps/web/src/components/NewAppLayout.tsx:868` | brand active-state chip | `bg-[var(--brand-muted)] text-[var(--aw-accent)]` |
| `apps/web/src/components/NewAppLayout.tsx:993` | brand chip CTA | `--brand-muted` bg + `--aw-accent` text/border |
| `apps/web/src/components/NewAppLayout.tsx:1596` | brand pill background | `bg-[var(--aw-accent)] text-[var(--aw-accent-text)]` |
| `apps/web/src/components/NewAppLayout.tsx:1639` | brand icon tile bg | `bg-[var(--brand-muted-strong)]` |
| `apps/web/src/components/NewAppLayout.tsx:1640` | brand icon stroke | `color="var(--aw-accent)"` (Stay) |
| `apps/web/src/components/PredictDepositButton.tsx:21` | brand CTA chip | `--brand-muted` bg + `--aw-accent` text/border |
| `apps/web/src/components/PredictAccountButton.tsx:262` | brand CTA chip | `--brand-muted` bg + `--aw-accent` text/border |
| `apps/web/src/components/PredictSubNav.tsx:81` | active nav item | `text-[var(--aw-accent)] bg-[var(--brand-muted)]` |
| `apps/web/src/components/modals/WithdrawModal.tsx:502` | brand balance display | `text-[var(--aw-accent)]` |
| `apps/web/src/components/modals/WithdrawModal.tsx:531` | brand hover state | `hover:text-[var(--aw-accent)]` |
| `apps/web/src/components/modals/WithdrawModal.tsx:539` | brand hover state | `hover:text-[var(--aw-accent)]` |
| `apps/web/src/components/modals/WithdrawModal.tsx:621` | brand CTA bg | Stay — use `var(--aw-accent)` + custom hover/active scale tokens |
| `apps/web/src/components/modals/DepositHyperliquidUsdcModal.tsx:642` | hover brand | `hover:text-[var(--aw-accent)]` |
| `apps/web/src/components/modals/DepositHyperliquidUsdcModal.tsx:654` | hover brand | `hover:text-[var(--aw-accent)]` |
| `apps/web/src/components/modals/DepositHyperliquidUsdcModal.tsx:743` | brand CTA bg | Stay — `var(--aw-accent)` |
| `apps/web/src/components/modals/DepositHyperliquidUsdcModal.tsx:867` | brand chip | `bg-[var(--brand-muted)]` + `text-[var(--aw-accent)]` |
| `apps/web/src/components/modals/DepositHyperliquidUsdcModal.tsx:932` | brand balance display | `text-[var(--aw-accent)]` |
| `apps/web/src/components/FundWalletModal.tsx:460` | brand CTA chip | `--brand-muted` bg + `--aw-accent` text/border |
| `apps/web/src/components/FundWalletModal.tsx:475` | brand balance | `text-[var(--aw-accent)]` |
| `apps/web/src/components/FundWalletModal.tsx:486-496` | brand card surface (4 sites) | `--brand-muted` bg + `--aw-accent` text |
| `apps/web/src/components/FundWalletModal.tsx:572` | brand check icon | `text-[var(--aw-accent)]` (Stay) |
| `apps/web/src/components/FundWalletModal.tsx:727-759` | brand info panel (4 sites) | `--brand-muted` bg + `--aw-accent` text |
| `apps/web/src/components/FundWalletModal.tsx:899-950` | brand info panel (4 sites) | `--brand-muted` bg + `--aw-accent` text |
| `apps/web/src/components/FundWalletModal.tsx:1313` | focus-within brand ring | `focus-within:border-[var(--brand-muted-border)]` |
| `apps/web/src/components/FundWalletModal.tsx:1330` | brand MAX button | `--brand-muted` bg + `--aw-accent` text |
| `apps/web/src/components/FundWalletModal.tsx:1353` | focus brand border | `focus:border-[var(--brand-muted-border)]` |
| `apps/web/src/components/FundWalletModal.tsx:1371` | brand CTA | `bg-[var(--aw-accent)] text-zinc-900` (Stay) |
| `apps/web/src/components/page/PredictPortfolioPage.tsx:108` | inline `stroke="#C7FF2E"` | Stay — `stroke="var(--aw-accent)"` |
| `apps/web/src/components/page/PredictPortfolioPage.tsx:116` | inline `fill="#C7FF2E"` | Stay — `fill="var(--aw-accent)"` |
| `apps/web/src/components/page/PredictPortfolioPage.tsx:133` | brand CTA bg | Stay — promote `b6ed1c` / `a6d913` to `--aw-accent-hover` / `--aw-accent-active` |
| `apps/web/src/components/page/PredictPortfolioPage.tsx:636` | brand check icon | `color: "var(--aw-accent)"` |
| `apps/web/src/components/page/PerpetualsPage.tsx:1163` | TradingView loading spinner | `loadingForegroundColor: "var(--aw-accent)"` (string read by SDK — verify SDK supports CSS vars; if not, document `defaultTheme.colors.primary.default` link) |
| `packages/core/src/libs/config.ts:7` | `bullish: "#c7ff2e"` | Promote to import from `tokens.json` (out of scope — needs build step) |
| `packages/ui-base/src/styles/heroui.ts:35,144` | HeroUI theme primary `#c7ff2e` | Out of scope — handled by heroui theme bridge. Keep in sync with tokens.json. |
| `packages/ui-base/src/styles/defaultTheme.ts:3,8` | `bullish` + `primary.default` | Same — out of scope, mirror token. |

Total remaining: **~38 sites** across 11 files.

---

## DS-3 Long/Short/Bid/Ask follow-up (remaining `text-red-*` / `text-green-*` chrome)

| file:line | classification | recommended token |
| --- | --- | --- |
| `apps/web/src/components/NewAppLayout.tsx:1507` | logout danger CTA | Stay — `text-red-400` is status-danger, but should still use `var(--aw-danger)` for consistency |
| `apps/web/src/components/NewAppLayout.tsx:1509` | logout icon bg | `bg-[var(--aw-danger-bg)]` |
| `apps/web/src/components/PredictAccountButton.tsx:557` | logout CTA | `var(--aw-danger)` |
| `apps/web/src/components/PredictAccountButton.tsx:559` | logout icon bg | `bg-[var(--aw-danger-bg)]` |
| `apps/web/src/components/FundWalletModal.tsx:1352` | error border | `var(--aw-danger)` |
| `apps/web/src/components/FundWalletModal.tsx:1357` | error text | `text-[var(--aw-danger)]` |
| `apps/web/src/components/page/PredictPortfolioPage.tsx:1177` | "Cancel order" red chip | `--semantic-no` (or `--aw-danger` — judgment call: cancel is destructive) |
| `apps/web/src/components/page/PredictPortfolioPage.tsx:1242` | "Cancel order" red chip | same as above |
| `apps/web/src/components/page/EventActivitySection.tsx:328` | compact Redeem | `--semantic-yes` |
| `apps/web/src/components/page/EventActivitySection.tsx:336` | compact Sell | `--semantic-no` |
| `apps/web/src/components/page/EventActivitySection.tsx:560` | Cancel chip | `--semantic-no` or `--aw-danger` |
| `apps/web/src/components/page/EventActivitySection.tsx:600` | Cancel chip | same |

Total remaining: **~12 sites** across 5 files.

---

## Notes & blockers

- HeroUI theme tokens (`packages/ui-base/src/styles/heroui.ts` + `defaultTheme.ts`) are wired into HeroUI's design-system at runtime — refactoring them needs to round-trip through HeroUI's `extendTheme` helper. Recommend a dedicated follow-up that imports `tokens.json` and computes the theme programmatically.
- `text-success` / `text-danger` (Tailwind tokens defined via HeroUI's plugin) are already semantic. The 25+ occurrences in `packages/ui-launchpad/` and `packages/ui-dex/` are correctly using HeroUI semantic tokens and need no migration.
- `packages/ui-dex/src/hooks/useTradingView.ts` lines 56-57 (`upColor: "#BCFF2E"`, `downColor: "#F76816"`) are TradingView chart colors. These need to be exposed as semantic tokens (`--chart-up`, `--chart-down`) when ui-dex consumes `tokens.json` directly. Out of scope for Sprint 2.
- The orange `#F76816` is Axiom secondary brand (Short) — should be promoted to a token in Sprint 3.

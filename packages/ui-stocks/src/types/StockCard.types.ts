/**
 * Public Props surface for <StockCard /> and friends.
 * Reference: storybook-stockcard-spec.md §3.
 */

import type { AssetProvider, Side } from "./AssetProvider";

export type StockCardMode = "mini" | "spot" | "perp" | "combo" | "terminal";
export type StockCardDensity = "mini" | "standard" | "pro";
export type StockCardTheme = "inherit" | "light" | "dark" | "liberfi-neon";

export interface StockCardBrand {
  /** Brand accent — injected as CSS var --stockcard-accent. */
  accent?: string;
  /** Site logo URL shown in powered-by zone. */
  logoUrl?: string;
  /** Advanced: CSS var overrides. */
  cssVars?: Record<string, string>;
}

export interface StockCardFees {
  /** Jupiter `platformFeeBps` for spot routes. Default 25. */
  platformFeeBps?: number;
  /** Hyperliquid Builder Code bps for perp. Default 10. */
  builderFeeBps?: number;
  /** Liberfi builder wallet address (injected at runtime). */
  builderAddress?: string;
  /** Solana fee receiver account (spot). */
  feeAccount?: string;
}

export interface StockCardCompliance {
  /** ISO 3166 alpha-2 region codes blocked from interaction. */
  blockedRegions?: string[];
  /** Force Risk Acknowledgement before first trade. */
  requireRiskAck?: boolean;
  riskDisclosureUrl?: string;
  /** Backed prospectus link (spot only). */
  prospectusUrl?: string;
  termsUrl?: string;
}

export interface StockCardAllowlist {
  /** Allowed tickers (no chain suffix). */
  allowedAssets?: string[];
  /** Default-displayed ticker. */
  defaultAsset?: string;
  /** Whether end-user may switch asset in dropdown. */
  assetSwitchEnabled?: boolean;
}

export interface StockCardQuoteOpts {
  defaultSlippageBps?: number;
  slippageBpsOptions?: number[];
  quoteRefreshMs?: number;
}

export interface StockCardPerpOpts {
  defaultLeverage?: number;
  maxLeverage?: number;
  leverageStep?: number;
}

export interface StockCardDisplay {
  showChart?: boolean;
  showOrderbook?: boolean;
  showPositions?: boolean;
  /** Proof-of-Reserves link (spot). */
  showPoR?: boolean;
  density?: StockCardDensity;
  /** i18n locale code; defaults to host Liberfi i18n. */
  language?: string;
  /** Theme override; defaults to inherit. */
  theme?: StockCardTheme;
}

export interface StockCardReceipt {
  mode: "spot" | "perp";
  side: Side;
  symbol: string;
  size: string;
  notionalUsd: string;
  feePaidBps: number;
  txHash?: string;
  timestamp: number;
}

export type StockCardErrorCode =
  | "WALLET_NOT_CONNECTED"
  | "INSUFFICIENT_BALANCE"
  | "QUOTE_FAILED"
  | "SUBMIT_FAILED"
  | "APPROVAL_REQUIRED"
  | "GEOBLOCKED"
  | "TOKEN_2022_UNSUPPORTED"
  | "PROVIDER_UNAVAILABLE";

export interface StockCardError {
  code: StockCardErrorCode;
  message: string;
  cause?: unknown;
}

export interface StockCardCallbacks {
  onTradeSuccess?: (receipt: StockCardReceipt) => void;
  onConnect?: (address: string, chain: "solana" | "hyperliquid") => void;
  onError?: (err: StockCardError) => void;
  /** Avoid TRD-001: bubble insufficient-balance to template layer. */
  onInsufficientBalance?: (needed: number, have: number, asset: string) => void;
  onGeoblocked?: (region: string) => void;
  onModeChange?: (mode: "spot" | "perp") => void;
  /**
   * Sprint-0 only: invoked when user clicks Buy/Sell before real
   * submitOrder is wired. Lets parent template fake a tx for stories.
   */
  onTradeIntent?: (intent: {
    mode: "spot" | "perp";
    side: Side;
    symbol: string;
    size: string;
  }) => void;
}

export interface StockCardA11y {
  "aria-label"?: string;
  "aria-describedby"?: string;
}

export interface StockCardProps extends StockCardCallbacks, StockCardA11y {
  /** Required: ticker (no chain suffix), e.g. 'TSLA'. */
  symbol: string;
  mode: StockCardMode;
  /**
   * Required (Builder-injected): Liberfi affiliate code for revenue
   * routing. NOTE Sprint-0: this is recorded into telemetry but the
   * Hyperliquid Builder Code is NOT yet attached to the perp order
   * payload (see useHyperliquidPlaceOrder.ts header).
   */
  affiliateBuilderCode: string;

  /** Provider injection — default Liberfi runtime supplies these. */
  spotProvider?: AssetProvider;
  perpProvider?: AssetProvider;

  brand?: StockCardBrand;
  fees?: StockCardFees;
  compliance?: StockCardCompliance;
  allowlist?: StockCardAllowlist;
  quoteOpts?: StockCardQuoteOpts;
  perpOpts?: StockCardPerpOpts;
  display?: StockCardDisplay;

  containerWidth?: "auto" | number;
  testId?: string;
}

/**
 * Internal status — surfaced via render props for Mini/Spot variants.
 * Reflects storybook-stockcard-spec.md §4.
 */
export type StockCardStatus =
  | "loading"
  | "ready"
  | "disconnected"
  | "geoblocked"
  | "error";

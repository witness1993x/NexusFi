/**
 * Unified AssetProvider abstraction for Liberfi StockCard.
 *
 * Implementations:
 *   - JupiterSpotProvider     → xStocks spot (Solana / Token-2022)
 *   - HyperliquidPerpProvider → trade[XYZ] HIP-3 perps
 *
 * Sprint-0 scope: getTicker + getQuote scaffolding only.
 * submitOrder / subscribeOrderbook are TODOs for Sprint 1.
 *
 * Reference: storybook-stockcard-spec.md §5.
 */

export type AssetMode = "spot" | "perp";
export type Side = "buy" | "sell" | "long" | "short";

export interface AssetSymbol {
  /** e.g. 'TSLA' — pure ticker, no chain suffix */
  ticker: string;
  /** e.g. 'TSLAX' (spot) | 'TSLA-PERP' (perp) — display-only */
  displaySymbol: string;
  chain: "solana" | "hyperliquid";
  /** Solana SPL Token-2022 mint (spot) */
  mintAddress?: string;
  /** Hyperliquid HIP-3 asset index (perp) */
  assetIndex?: number;
  decimals: number;
  /** Token-2022 scaled UI multiplier — string-encoded BN. */
  scaledMultiplier?: string;
}

export interface Ticker {
  ticker: string;
  /** Last price in USD as a decimal string (precision-safe). */
  priceUsd: string;
  /** 24h price change as bps (signed). */
  change24hBps: number;
  /** 24h notional volume in USD (decimal string). */
  volumeUsd24h?: string;
  /** Last-update epoch ms. */
  ts: number;
  /** Optional sparkline (24h) — array of close prices. */
  sparkline?: number[];
}

export interface Quote {
  side: Side;
  /** Input notional (USDC for buy, base for sell). */
  inputAmount: string;
  /** Output amount in opposite asset. */
  outputAmount: string;
  priceUsd: string;
  priceImpactBps: number;
  feeBps: number;
  validUntilMs: number;
  /** Provider-specific opaque payload, used by submitOrder. */
  rawRoute: unknown;
}

export interface Orderbook {
  bids: Array<[price: string, size: string]>;
  asks: Array<[price: string, size: string]>;
  spread: string;
  ts: number;
}

export interface OrderRequest {
  side: Side;
  symbol: AssetSymbol;
  size: string;
  slippageBps?: number;
  /** perp only */
  leverage?: number;
  /** perp only (Hyperliquid HIP-3) */
  builderFeeBps?: number;
  /** spot only (Jupiter) */
  platformFeeBps?: number;
  /** spot only — Jupiter fee receiver */
  feeAccount?: string;
  /** Optional cached quote that prompted this submission. */
  quote?: Quote;
}

export interface OrderReceipt {
  txHash: string;
  filledSize: string;
  avgPrice: string;
  feePaid: string;
  status: "confirmed" | "partial" | "failed";
}

/**
 * Wallet signer surface. Sprint-0 keeps this as an opaque stub —
 * Sprint-1 will tighten this against the actual `@liberfi.io/wallet-connector`
 * Solana/EVM signer shapes once the perp submit path is wired.
 */
export interface WalletSigner {
  chain: "solana" | "hyperliquid";
  address: string;
  /** Opaque sign hook — provider-specific payload + signature shape. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sign: (payload: any) => Promise<any>;
}

/**
 * Subscription handle for streaming endpoints. Calling unsubscribe()
 * detaches the listener and frees any underlying WS resources.
 */
export type Unsubscribe = () => void;

export interface AssetProvider {
  /** Wallet chain identification, drives wallet connector routing. */
  readonly chain: "solana" | "hyperliquid";
  /** Provider mode — surfaced for diagnostic logging / Story labels. */
  readonly mode: AssetMode;

  /** Static list of supported assets for this provider. */
  listAssets(): Promise<AssetSymbol[]>;

  /** One-shot ticker (price + 24h change). */
  getTicker(symbol: AssetSymbol): Promise<Ticker>;

  /**
   * Streaming ticker. Returns an unsubscribe handle. Implementations
   * MAY simulate streaming by polling getTicker(); StockCard does not
   * care whether the transport is WS or HTTP-poll.
   */
  subscribeTicker(symbol: AssetSymbol, cb: (t: Ticker) => void): Unsubscribe;

  /** Pre-trade quote (no signature). */
  getQuote(symbol: AssetSymbol, side: Side, size: string): Promise<Quote>;

  /** Orderbook is perp-only (Sprint 2). Spot provider returns undefined. */
  subscribeOrderbook?(symbol: AssetSymbol, cb: (ob: Orderbook) => void): Unsubscribe;

  /**
   * Submit an order. Sprint-0 implementations throw `PROVIDER_UNAVAILABLE`
   * — wired in Sprint 1.
   */
  submitOrder(req: OrderRequest, signer: WalletSigner): Promise<OrderReceipt>;

  /** User balance for this asset (string-encoded ui_amount). */
  getBalance(symbol: AssetSymbol, address: string): Promise<string>;
}

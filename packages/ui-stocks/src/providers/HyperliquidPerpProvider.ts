/**
 * HyperliquidPerpProvider — adapter from the existing
 * `@liberfi.io/ui-perpetuals` IPerpetualsClient surface to the
 * unified AssetProvider contract used by <StockCard />.
 *
 * Sprint-0 scope:
 *   - getTicker / subscribeTicker scaffolding (HTTP-poll fallback)
 *   - getQuote framework (mid-price * size, fee estimate)
 *   - submitOrder TODO — wired in Sprint 1 against the existing
 *     useHyperliquidPlaceOrder hook (see apps/web/src/hooks/
 *     useHyperliquidPlaceOrder.ts header for builder-code policy).
 *
 * IMPORTANT: per useHyperliquidPlaceOrder.ts header, we do NOT
 * attach a `builder` field to perp order payloads in Sprint 0.
 * Plumbing the Liberfi-owned builder address through `approveBuilderFee`
 * is a Sprint-1 deliverable.
 */

import type {
  AssetProvider,
  AssetSymbol,
  OrderReceipt,
  OrderRequest,
  Orderbook,
  Quote,
  Side,
  Ticker,
  Unsubscribe,
  WalletSigner,
} from "../types/AssetProvider";

export interface HyperliquidPerpProviderConfig {
  /** HTTP API base. Defaults to mainnet. */
  httpBase?: string;
  /** WS endpoint for orderbook / mids streaming. */
  wsUrl?: string;
  /** HIP-3 deployer DEX id (xstocks lives on `xyz`). */
  dex: "xyz";
  /** Liberfi builder address (Sprint-1 sign target). */
  builderAddress: string;
  /** Polling fallback interval (ms) for subscribeTicker. */
  pollIntervalMs?: number;
}

/**
 * Minimal external client surface that this adapter consumes from
 * `@liberfi.io/ui-perpetuals`. Modeled as a structural type so the
 * Sprint-0 build does not need to import the heavy SDK package.
 */
export interface PerpetualsClientLike {
  getMid(symbol: string, dex: string): Promise<{ priceUsd: string; ts: number }>;
  get24hChangeBps?(symbol: string, dex: string): Promise<number>;
  subscribeMid?(
    symbol: string,
    dex: string,
    cb: (priceUsd: string, ts: number) => void,
  ): Unsubscribe;
  subscribeOrderbook?(
    symbol: string,
    dex: string,
    cb: (ob: Orderbook) => void,
  ): Unsubscribe;
  getBalance?(address: string): Promise<string>;
}

export class HyperliquidPerpProvider implements AssetProvider {
  readonly chain = "hyperliquid" as const;
  readonly mode = "perp" as const;

  private readonly cfg: Required<
    Pick<HyperliquidPerpProviderConfig, "dex" | "builderAddress" | "pollIntervalMs">
  > &
    HyperliquidPerpProviderConfig;

  constructor(
    cfg: HyperliquidPerpProviderConfig,
    /**
     * Optional injection — for unit tests + Storybook the caller
     * can swap in a mock. In runtime we expect a thin wrapper over
     * `usePerpetualsClient()` from `@liberfi.io/ui-perpetuals`.
     */
    private readonly client: PerpetualsClientLike,
  ) {
    this.cfg = {
      httpBase: "https://api.hyperliquid.xyz",
      wsUrl: "wss://api.hyperliquid.xyz/ws",
      pollIntervalMs: 4000,
      ...cfg,
    };
  }

  async listAssets(): Promise<AssetSymbol[]> {
    // TODO Sprint-1: call info(`meta`) on dex=xyz and project HIP-3 assets.
    return [];
  }

  async getTicker(symbol: AssetSymbol): Promise<Ticker> {
    const { priceUsd, ts } = await this.client.getMid(symbol.ticker, this.cfg.dex);
    const change24hBps = (await this.client.get24hChangeBps?.(symbol.ticker, this.cfg.dex)) ?? 0;
    return {
      ticker: symbol.ticker,
      priceUsd,
      change24hBps,
      ts,
    };
  }

  subscribeTicker(symbol: AssetSymbol, cb: (t: Ticker) => void): Unsubscribe {
    if (this.client.subscribeMid) {
      return this.client.subscribeMid(symbol.ticker, this.cfg.dex, (priceUsd, ts) => {
        cb({ ticker: symbol.ticker, priceUsd, change24hBps: 0, ts });
      });
    }

    // Fallback: HTTP poll.
    let cancelled = false;
    const tick = async () => {
      if (cancelled) return;
      try {
        cb(await this.getTicker(symbol));
      } catch {
        // swallow — UI handles error state via the wrapping query
      }
    };
    void tick();
    const id = setInterval(tick, this.cfg.pollIntervalMs);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }

  async getQuote(symbol: AssetSymbol, side: Side, size: string): Promise<Quote> {
    // Sprint-0 framework: linear estimate using mid price.
    // Sprint-1 swaps this for a true L2-book walk + funding/fee normalisation.
    const { priceUsd } = await this.client.getMid(symbol.ticker, this.cfg.dex);
    const px = Number(priceUsd);
    const sz = Number(size);
    const notional = Number.isFinite(px * sz) ? (px * sz).toString() : "0";
    return {
      side,
      inputAmount: size,
      outputAmount: notional,
      priceUsd,
      priceImpactBps: 0,
      feeBps: 10, // builder fee placeholder; see header note
      validUntilMs: Date.now() + 4000,
      rawRoute: { kind: "hl-mid-stub", symbol: symbol.ticker, side, size, priceUsd },
    };
  }

  subscribeOrderbook(symbol: AssetSymbol, cb: (ob: Orderbook) => void): Unsubscribe {
    if (this.client.subscribeOrderbook) {
      return this.client.subscribeOrderbook(symbol.ticker, this.cfg.dex, cb);
    }
    return () => {};
  }

  async submitOrder(_req: OrderRequest, _signer: WalletSigner): Promise<OrderReceipt> {
    // TODO Sprint-1: route to useHyperliquidPlaceOrder semantics.
    // Steps: (1) ensure approveBuilderFee for Liberfi builder address,
    // (2) sign `order` action with 8% slippage cap (same as axiom),
    // (3) POST /exchange + parse `statuses[]` for filled/resting/error.
    // See apps/web/src/hooks/useHyperliquidPlaceOrder.ts.
    throw Object.assign(new Error("HyperliquidPerpProvider.submitOrder not implemented"), {
      code: "PROVIDER_UNAVAILABLE" as const,
    });
  }

  async getBalance(_symbol: AssetSymbol, address: string): Promise<string> {
    return (await this.client.getBalance?.(address)) ?? "0";
  }
}

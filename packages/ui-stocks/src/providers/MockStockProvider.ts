/**
 * MockStockProvider — in-memory AssetProvider for Storybook fixtures
 * and the apps/web `NEXT_PUBLIC_LIBERFI_STOCKS_BETA` preview grid.
 *
 * Mirrors the Storybook `createMockProvider` helper but lives in the
 * public package surface so it can be imported by apps/web without
 * reaching into `stories/`. NOT for production use.
 */

import type {
  AssetMode,
  AssetProvider,
  AssetSymbol,
  OrderReceipt,
  OrderRequest,
  Quote,
  Side,
  Ticker,
  Unsubscribe,
  WalletSigner,
} from "../types/AssetProvider";

export interface MockStockProviderOptions {
  mode?: AssetMode;
  chain?: "solana" | "hyperliquid";
  /** Override the resolved price. */
  price?: number;
  /** 24h change in bps (signed). */
  change24hBps?: number;
  /** Throw on getTicker — drives the Error story. */
  failTicker?: boolean;
  /** Delay first ticker emission — drives the Loading story. */
  loadingMs?: number;
  /** Optional 24h volume in USD (string). */
  volumeUsd24h?: string;
}

export function createMockStockProvider(
  opts: MockStockProviderOptions = {},
): AssetProvider {
  const mode: AssetMode = opts.mode ?? "spot";
  const chain = opts.chain ?? (mode === "perp" ? "hyperliquid" : "solana");
  const price = opts.price ?? 248.5;
  const change24hBps = opts.change24hBps ?? 321;
  const volumeUsd24h = opts.volumeUsd24h ?? "12400000";

  return {
    chain,
    mode,
    async listAssets(): Promise<AssetSymbol[]> {
      return [];
    },
    async getTicker(symbol): Promise<Ticker> {
      if (opts.failTicker) throw new Error("Provider unavailable (mock)");
      if (opts.loadingMs) await new Promise((r) => setTimeout(r, opts.loadingMs));
      return {
        ticker: symbol.ticker,
        priceUsd: price.toString(),
        change24hBps,
        volumeUsd24h,
        ts: Date.now(),
      };
    },
    subscribeTicker(symbol, cb): Unsubscribe {
      let cancelled = false;
      (async () => {
        if (opts.failTicker) return;
        if (opts.loadingMs) await new Promise((r) => setTimeout(r, opts.loadingMs));
        if (cancelled) return;
        cb({
          ticker: symbol.ticker,
          priceUsd: price.toString(),
          change24hBps,
          volumeUsd24h,
          ts: Date.now(),
        });
      })();
      return () => {
        cancelled = true;
      };
    },
    async getQuote(symbol, side: Side, size: string): Promise<Quote> {
      const sz = Number(size) || 0;
      const out = side === "buy" || side === "long" ? sz / price : sz * price;
      return {
        side,
        inputAmount: size,
        outputAmount: out.toFixed(4),
        priceUsd: price.toString(),
        priceImpactBps: 5,
        feeBps: 25,
        validUntilMs: Date.now() + 4000,
        rawRoute: { kind: "mock", symbol: symbol.ticker },
      };
    },
    async submitOrder(_req: OrderRequest, _signer: WalletSigner): Promise<OrderReceipt> {
      throw new Error("Mock provider does not submit orders");
    },
    async getBalance(): Promise<string> {
      return "1000";
    },
  };
}

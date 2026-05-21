/**
 * JupiterSpotProvider — xStocks spot (Token-2022 SPL on Solana) routed
 * through Jupiter Swap v2.
 *
 * Sprint-0 scope:
 *   - getTicker scaffolding via Jupiter `quote` endpoint (1-unit probe)
 *   - getQuote framework (proxies Jupiter quote response)
 *   - submitOrder TODO — Sprint-1 wires Token-2022 transfer-hook safe
 *     swap + Solana signer.
 *
 * IMPORTANT: Token-2022 scaled-ui-amount and transfer-hook compatibility
 * is the canonical Sprint-0 risk per xstocks.md §3.1 — submitOrder MUST
 * verify mint program id before signing.
 */

import type {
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

export interface JupiterSpotProviderConfig {
  /** Jupiter v2 API base. */
  jupApiBase?: string;
  /** Backed `/v1/assets` API base. */
  backedApiBase?: string;
  /** Backed Alliance API key. */
  backedApiKey?: string;
  /** Solana RPC URL — used for SPL Token-2022 balance queries (Sprint-1). */
  solanaRpcUrl?: string;
  /** Polling fallback interval (ms) for subscribeTicker. */
  pollIntervalMs?: number;
  /** USDC mint used as quote currency for ticker probes. */
  usdcMint?: string;
}

const DEFAULTS = {
  jupApiBase: "https://api.jup.ag/swap/v2",
  backedApiBase: "https://api.xstocks.fi/v1",
  pollIntervalMs: 4000,
  usdcMint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
};

export class JupiterSpotProvider implements AssetProvider {
  readonly chain = "solana" as const;
  readonly mode = "spot" as const;

  private readonly cfg: typeof DEFAULTS & JupiterSpotProviderConfig;

  constructor(cfg: JupiterSpotProviderConfig = {}) {
    this.cfg = { ...DEFAULTS, ...cfg };
  }

  async listAssets(): Promise<AssetSymbol[]> {
    // TODO Sprint-1: GET {backedApiBase}/assets and project to AssetSymbol[].
    return [];
  }

  async getTicker(symbol: AssetSymbol): Promise<Ticker> {
    // Sprint-0: probe a 1-token quote against USDC to derive a mid price.
    // The real ticker comes from Backed `/assets` + Jupiter price API in
    // Sprint-1; this keeps the surface populated for Storybook.
    const quote = await this.fetchJupiterQuote({
      inputMint: symbol.mintAddress ?? "",
      outputMint: this.cfg.usdcMint,
      amount: "1" + "0".repeat(symbol.decimals),
      slippageBps: 50,
    });

    return {
      ticker: symbol.ticker,
      priceUsd: quote?.outAmount ?? "0",
      change24hBps: 0,
      ts: Date.now(),
    };
  }

  subscribeTicker(symbol: AssetSymbol, cb: (t: Ticker) => void): Unsubscribe {
    let cancelled = false;
    const tick = async () => {
      if (cancelled) return;
      try {
        cb(await this.getTicker(symbol));
      } catch {
        // swallow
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
    const buying = side === "buy";
    const inputMint = buying ? this.cfg.usdcMint : (symbol.mintAddress ?? "");
    const outputMint = buying ? (symbol.mintAddress ?? "") : this.cfg.usdcMint;

    const raw = await this.fetchJupiterQuote({
      inputMint,
      outputMint,
      amount: size,
      slippageBps: 50,
    });

    return {
      side,
      inputAmount: size,
      outputAmount: raw?.outAmount ?? "0",
      priceUsd: raw?.priceUsd ?? "0",
      priceImpactBps: raw?.priceImpactBps ?? 0,
      feeBps: raw?.platformFeeBps ?? 25,
      validUntilMs: Date.now() + 4000,
      rawRoute: raw,
    };
  }

  async submitOrder(_req: OrderRequest, _signer: WalletSigner): Promise<OrderReceipt> {
    // TODO Sprint-1: POST {jupApiBase}/swap, sign with signer.sign(),
    // submit transaction, poll for confirmation, parse Token-2022 receipt.
    // Validate mint program id (Token-2022 vs legacy SPL) before signing —
    // see xstocks.md §3.1 transfer-hook compatibility.
    throw Object.assign(new Error("JupiterSpotProvider.submitOrder not implemented"), {
      code: "PROVIDER_UNAVAILABLE" as const,
    });
  }

  async getBalance(_symbol: AssetSymbol, _address: string): Promise<string> {
    // TODO Sprint-1: getTokenAccountsByOwner with mint filter + ui_amount.
    return "0";
  }

  // ---- private ------------------------------------------------------------

  private async fetchJupiterQuote(args: {
    inputMint: string;
    outputMint: string;
    amount: string;
    slippageBps: number;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  }): Promise<any> {
    if (!args.inputMint || !args.outputMint) return null;
    // Sprint-0: do not actually fetch — Storybook + tsc only.
    // The real fetch goes here in Sprint-1; we return a typed shape.
    return null;
  }
}

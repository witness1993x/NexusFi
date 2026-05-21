/**
 * StockCardSpot — xStocks spot trade card (Sprint-0 variant 2.2).
 *
 * Sprint-0 scope:
 *   - Buy/Sell toggle
 *   - Amount input + USDC quote display
 *   - Connect-wallet CTA (STUB — no Privy wiring yet)
 *   - Buy/Sell submit (STUB — onTradeIntent callback only)
 *
 * Wallet / signer / Token-2022 transfer-hook gating land in Sprint-1.
 */

import { Button, Card, CardBody, CardHeader, Input, Tab, Tabs } from "@heroui/react";
import { clsx } from "clsx";
import { useCallback, useMemo, useState } from "react";
import { useQuote } from "../../hooks/useQuote";
import { useTicker } from "../../hooks/useTicker";
import type { AssetSymbol, Side } from "../../types/AssetProvider";
import type { StockCardProps, StockCardStatus } from "../../types/StockCard.types";

export interface StockCardSpotProps
  extends Pick<
    StockCardProps,
    | "symbol"
    | "spotProvider"
    | "brand"
    | "fees"
    | "compliance"
    | "quoteOpts"
    | "display"
    | "testId"
    | "affiliateBuilderCode"
    | "aria-label"
    | "onConnect"
    | "onError"
    | "onTradeSuccess"
    | "onTradeIntent"
    | "onInsufficientBalance"
    | "onGeoblocked"
  > {
  /** Optional override of compliance pipe (e.g. Story-time geoblock). */
  status?: StockCardStatus;
  /** Stub: pretend wallet is connected (for stories). */
  isConnected?: boolean;
  /** Stub: pretend wallet balance for insufficient-balance demo (USDC ui-amount). */
  mockBalance?: number;
}

export function StockCardSpot({
  symbol,
  spotProvider,
  brand,
  fees,
  quoteOpts,
  display,
  testId,
  affiliateBuilderCode,
  status: forcedStatus,
  isConnected = false,
  mockBalance,
  "aria-label": ariaLabel,
  onConnect,
  onTradeIntent,
  onGeoblocked,
  onInsufficientBalance,
}: StockCardSpotProps) {
  const [side, setSide] = useState<Side>("buy");
  const [amount, setAmount] = useState("");

  const assetSymbol = useMemo<AssetSymbol>(
    () => ({
      ticker: symbol,
      displaySymbol: `${symbol}X`,
      chain: "solana",
      decimals: 6,
    }),
    [symbol],
  );

  const tickerState = useTicker(spotProvider, assetSymbol);
  const quoteState = useQuote({
    provider: spotProvider,
    symbol: assetSymbol,
    side,
    size: amount,
    refreshMs: quoteOpts?.quoteRefreshMs ?? 4000,
  });

  const handleConnect = useCallback(() => {
    // STUB Sprint-0: Privy wallet connect lives in Sprint-1.
    console.info("[StockCardSpot] connect requested — Privy wiring Sprint-1");
    onConnect?.("STUB_WALLET", "solana");
  }, [onConnect]);

  const handleSubmit = useCallback(() => {
    const sizeNum = Number(amount);
    // TRD-001: fire insufficient-balance callback BEFORE submit when known.
    if (
      side === "buy" &&
      typeof mockBalance === "number" &&
      Number.isFinite(sizeNum) &&
      sizeNum > mockBalance
    ) {
      onInsufficientBalance?.(sizeNum, mockBalance, "USDC");
      return;
    }
    // STUB Sprint-0: real swap path lands in Sprint-1.
    console.info("[StockCardSpot] trade intent", {
      affiliateBuilderCode,
      mode: "spot" as const,
      side,
      symbol,
      size: amount,
    });
    onTradeIntent?.({ mode: "spot", side, symbol, size: amount });
  }, [
    affiliateBuilderCode,
    side,
    symbol,
    amount,
    mockBalance,
    onTradeIntent,
    onInsufficientBalance,
  ]);

  // Sprint-0: forced status drives story-only states (geoblock, disconnect).
  if (forcedStatus === "geoblocked") {
    onGeoblocked?.("US");
    return (
      <Card
        className="w-full max-w-[420px] border border-warning-200 bg-content1"
        data-testid={testId}
        aria-label={ariaLabel ?? `Stock trade card for ${symbol}`}
      >
        <CardBody>
          <p className="text-base font-semibold text-warning">
            Region not supported
          </p>
          <p className="text-sm text-default-500">
            Onchain stocks are unavailable in your region.
          </p>
        </CardBody>
      </Card>
    );
  }

  const accentStyle = brand?.accent
    ? ({ "--stockcard-accent": brand.accent } as React.CSSProperties)
    : undefined;
  const platformFeeBps = fees?.platformFeeBps ?? 25;

  const showDisconnected = forcedStatus === "disconnected" || !isConnected;

  return (
    <Card
      className={clsx(
        "w-full max-w-[420px] border border-default-200 bg-content1",
        display?.density === "mini" && "max-w-[320px]",
      )}
      style={accentStyle}
      data-testid={testId}
      aria-label={ariaLabel ?? `Stock trade card for ${symbol}`}
    >
      <CardHeader className="flex flex-col items-stretch gap-1 pb-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {brand?.logoUrl ? (
              <img src={brand.logoUrl} className="h-6 w-6 rounded-full" alt="" />
            ) : (
              <div className="h-6 w-6 rounded-full bg-default-300" aria-hidden />
            )}
            <span className="text-base font-semibold">{symbol}</span>
            <span className="text-xs text-default-500">{assetSymbol.displaySymbol}</span>
          </div>
          {tickerState.status === "ready" && tickerState.ticker && (
            <span
              className={clsx(
                "text-xs font-medium",
                tickerState.ticker.change24hBps >= 0 ? "text-success" : "text-danger",
              )}
            >
              {tickerState.ticker.change24hBps >= 0 ? "▲" : "▼"}{" "}
              {(Math.abs(tickerState.ticker.change24hBps) / 100).toFixed(2)}%
            </span>
          )}
        </div>
        {tickerState.status === "ready" && tickerState.ticker && (
          <span className="text-2xl font-bold tabular-nums">
            ${formatPrice(tickerState.ticker.priceUsd)}
          </span>
        )}
      </CardHeader>

      <CardBody className="gap-3 pt-0">
        <Tabs
          aria-label="Trade side"
          selectedKey={side}
          onSelectionChange={(key) => setSide(String(key) as Side)}
          variant="solid"
          color={side === "buy" ? "success" : "danger"}
          size="sm"
        >
          <Tab key="buy" title="Buy" />
          <Tab key="sell" title="Sell" />
        </Tabs>

        <Input
          type="number"
          label={side === "buy" ? "Pay (USDC)" : `Sell (${symbol}X)`}
          value={amount}
          onValueChange={setAmount}
          placeholder="0.00"
          inputMode="decimal"
          aria-label="Trade amount"
        />

        <div className="rounded-md bg-default-100 p-2 text-xs">
          {quoteState.status === "loading" && <span>Fetching quote…</span>}
          {quoteState.status === "idle" && <span>Enter an amount to see the quote</span>}
          {quoteState.status === "error" && (
            <span className="text-danger">Quote failed: {quoteState.error?.message}</span>
          )}
          {quoteState.status === "ready" && quoteState.quote && (
            <div className="flex flex-col gap-1 tabular-nums">
              <div className="flex justify-between">
                <span>You receive</span>
                <span>
                  {quoteState.quote.outputAmount}{" "}
                  {side === "buy" ? `${symbol}X` : "USDC"}
                </span>
              </div>
              <div className="flex justify-between text-default-500">
                <span>Fee</span>
                <span>{(platformFeeBps / 100).toFixed(2)}%</span>
              </div>
              <div className="flex justify-between text-default-500">
                <span>Slippage</span>
                <span>
                  {((quoteOpts?.defaultSlippageBps ?? 50) / 100).toFixed(2)}%
                </span>
              </div>
            </div>
          )}
        </div>

        {showDisconnected ? (
          <Button color="primary" onPress={handleConnect} fullWidth>
            Connect Wallet
          </Button>
        ) : (
          <Button
            color={side === "buy" ? "success" : "danger"}
            onPress={handleSubmit}
            fullWidth
            isDisabled={!amount || Number(amount) <= 0}
          >
            {side === "buy" ? `Buy ${symbol}X` : `Sell ${symbol}X`}
          </Button>
        )}

        {display?.showPoR !== false && (
          <a
            href="https://xstocks.fi/proof-of-reserves"
            target="_blank"
            rel="noreferrer noopener"
            className="text-xs text-default-500 underline"
          >
            Proof of Reserves ↗
          </a>
        )}
      </CardBody>
    </Card>
  );
}

function formatPrice(raw: string): string {
  const n = Number(raw);
  if (!Number.isFinite(n)) return raw;
  if (n >= 1000) return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
  if (n >= 1) return n.toFixed(2);
  return n.toPrecision(4);
}

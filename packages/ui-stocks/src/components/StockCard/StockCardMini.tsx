/**
 * StockCardMini — read-only quote card (Sprint-0 variant 2.1).
 *
 * Displays ticker, last price, 24h change, optional sparkline placeholder.
 * No wallet, no signing, no order intent — minimal embed-rate component.
 */

import { Card, CardBody, CardHeader, Skeleton } from "@heroui/react";
import { clsx } from "clsx";
import { useMemo } from "react";
import { useTicker } from "../../hooks/useTicker";
import type { AssetSymbol } from "../../types/AssetProvider";
import type { StockCardProps } from "../../types/StockCard.types";

export interface StockCardMiniProps
  extends Pick<
    StockCardProps,
    | "symbol"
    | "spotProvider"
    | "perpProvider"
    | "brand"
    | "display"
    | "testId"
    | "aria-label"
    | "onError"
  > {
  /** Forces a specific provider to drive the ticker. Defaults: prefer spot then perp. */
  preferredProvider?: "spot" | "perp";
}

export function StockCardMini({
  symbol,
  spotProvider,
  perpProvider,
  preferredProvider = "spot",
  brand,
  display,
  testId,
  "aria-label": ariaLabel,
}: StockCardMiniProps) {
  const provider =
    preferredProvider === "spot"
      ? (spotProvider ?? perpProvider)
      : (perpProvider ?? spotProvider);

  const assetSymbol = useMemo<AssetSymbol>(
    () => ({
      ticker: symbol,
      displaySymbol: provider?.mode === "perp" ? `${symbol}-PERP` : `${symbol}X`,
      chain: provider?.chain ?? "solana",
      decimals: 6,
    }),
    [symbol, provider?.chain, provider?.mode],
  );

  const { status, ticker, error } = useTicker(provider, assetSymbol);

  const accentStyle = brand?.accent
    ? ({ "--stockcard-accent": brand.accent } as React.CSSProperties)
    : undefined;

  return (
    <Card
      className={clsx(
        "w-full max-w-[420px] border border-default-200 bg-content1",
        "text-foreground",
        display?.density === "mini" && "max-w-[320px] text-sm",
        display?.density === "pro" && "max-w-[480px]",
      )}
      style={accentStyle}
      data-testid={testId}
      aria-label={ariaLabel ?? `Stock quote card for ${symbol}`}
    >
      <CardHeader className="flex items-center justify-between gap-2 pb-2">
        <div className="flex items-center gap-2">
          {brand?.logoUrl ? (
            <img src={brand.logoUrl} className="h-6 w-6 rounded-full" alt="" />
          ) : (
            <div className="h-6 w-6 rounded-full bg-default-300" aria-hidden />
          )}
          <span className="text-base font-semibold">{symbol}</span>
          <span className="text-xs text-default-500">{assetSymbol.displaySymbol}</span>
        </div>
        <span className="text-[10px] uppercase tracking-wider text-default-400">
          {provider?.chain ?? "—"}
        </span>
      </CardHeader>

      <CardBody className="gap-2 pt-0">
        {status === "loading" && (
          <>
            <Skeleton className="h-7 w-32 rounded-md" />
            <Skeleton className="h-3 w-20 rounded-md" />
            <Skeleton className="h-10 w-full rounded-md" />
          </>
        )}

        {status === "error" && (
          <div role="alert" className="text-sm text-danger">
            <p className="font-medium">Quote unavailable</p>
            <p className="text-xs text-default-500">{error?.message}</p>
          </div>
        )}

        {status === "ready" && ticker && (
          <>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold tabular-nums">
                ${formatPrice(ticker.priceUsd)}
              </span>
              <span
                className={clsx(
                  "text-sm font-medium",
                  ticker.change24hBps >= 0 ? "text-success" : "text-danger",
                )}
              >
                {ticker.change24hBps >= 0 ? "▲" : "▼"}{" "}
                {(Math.abs(ticker.change24hBps) / 100).toFixed(2)}%
              </span>
            </div>

            {/* Sprint-0 sparkline placeholder; Sprint-1 swaps in Recharts mini area. */}
            <div
              aria-hidden
              className="h-10 w-full rounded-md bg-gradient-to-r from-default-100 to-default-200"
              style={{
                background: brand?.accent
                  ? `linear-gradient(90deg, transparent, ${brand.accent}33)`
                  : undefined,
              }}
            />

            {ticker.volumeUsd24h && (
              <p className="text-xs text-default-500">
                Vol ${formatPrice(ticker.volumeUsd24h)} · 24h
              </p>
            )}
          </>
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

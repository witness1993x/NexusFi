/**
 * StockCardPerp — Hyperliquid HIP-3 perp trade card (Sprint-1 variant 2.3).
 *
 * Sprint-1 scope:
 *   - Long/Short toggle (perp Side semantics)
 *   - Size input (in base units OR USDC notional)
 *   - Leverage slider (1× → maxLeverage, default 50)
 *   - Cross / Isolated margin toggle
 *   - TP / SL optional triggers
 *   - approveAgent + approveBuilderFee gated step (STUB only)
 *   - 8-section order ticket layout (Side / Size / Leverage / Margin / TP-SL / Quote / Approvals / CTA)
 *
 * Real signing / `useHyperliquidPlaceOrder` wiring lands in Sprint-2.
 * Builder Code is recorded but not yet attached to chain payload.
 *
 * Reference: storybook-stockcard-spec.md §3.3 + 00-evaluation-memo §6.2.
 */

import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Input,
  Slider,
  Switch,
  Tab,
  Tabs,
} from "@heroui/react";
import { clsx } from "clsx";
import { useCallback, useMemo, useState } from "react";
import { useQuote } from "../../hooks/useQuote";
import { useTicker } from "../../hooks/useTicker";
import type { AssetSymbol, Side } from "../../types/AssetProvider";
import type { StockCardProps, StockCardStatus } from "../../types/StockCard.types";

export interface StockCardPerpProps
  extends Pick<
    StockCardProps,
    | "symbol"
    | "perpProvider"
    | "brand"
    | "fees"
    | "compliance"
    | "quoteOpts"
    | "perpOpts"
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
  /** Force a status (Story-only) — geoblock / disconnect. */
  status?: StockCardStatus;
  /** Stub: pretend wallet is connected. */
  isConnected?: boolean;
  /** Stub: pretend the agent wallet was already approved (skips approveAgent CTA). */
  agentApproved?: boolean;
  /** Stub: pretend the Liberfi builder-fee was already approved. */
  builderFeeApproved?: boolean;
}

type Margin = "cross" | "isolated";

const DEFAULT_MAX_LEVERAGE = 50;
const DEFAULT_LEVERAGE = 5;

export function StockCardPerp({
  symbol,
  perpProvider,
  brand,
  fees,
  perpOpts,
  quoteOpts,
  display,
  testId,
  affiliateBuilderCode,
  status: forcedStatus,
  isConnected = false,
  agentApproved = false,
  builderFeeApproved = false,
  "aria-label": ariaLabel,
  onConnect,
  onTradeIntent,
  onGeoblocked,
  onInsufficientBalance,
}: StockCardPerpProps) {
  const maxLeverage = perpOpts?.maxLeverage ?? DEFAULT_MAX_LEVERAGE;
  const defaultLeverage = perpOpts?.defaultLeverage ?? DEFAULT_LEVERAGE;

  const [side, setSide] = useState<Side>("long");
  const [size, setSize] = useState("");
  const [leverage, setLeverage] = useState<number>(defaultLeverage);
  const [margin, setMargin] = useState<Margin>("cross");

  const [tpEnabled, setTpEnabled] = useState(false);
  const [slEnabled, setSlEnabled] = useState(false);
  const [tpPrice, setTpPrice] = useState("");
  const [slPrice, setSlPrice] = useState("");

  const [agentOk, setAgentOk] = useState(agentApproved);
  const [builderOk, setBuilderOk] = useState(builderFeeApproved);

  const assetSymbol = useMemo<AssetSymbol>(
    () => ({
      ticker: symbol,
      displaySymbol: `${symbol}-PERP`,
      chain: "hyperliquid",
      decimals: 6,
    }),
    [symbol],
  );

  const tickerState = useTicker(perpProvider, assetSymbol);
  const quoteState = useQuote({
    provider: perpProvider,
    symbol: assetSymbol,
    side,
    size,
    refreshMs: quoteOpts?.quoteRefreshMs ?? 4000,
  });

  // STUB approveAgent — Sprint-2 plumbs this into Hyperliquid agent wallet flow.
  const handleApproveAgent = useCallback(() => {
    console.info("[StockCardPerp] approveAgent requested (STUB)");
    setAgentOk(true);
  }, []);

  // STUB approveBuilderFee — Sprint-2 wires this against the Liberfi builder address.
  const handleApproveBuilderFee = useCallback(() => {
    console.info("[StockCardPerp] approveBuilderFee requested (STUB)", {
      builderAddress: fees?.builderAddress,
      builderFeeBps: fees?.builderFeeBps ?? 10,
    });
    setBuilderOk(true);
  }, [fees?.builderAddress, fees?.builderFeeBps]);

  const handleConnect = useCallback(() => {
    console.info("[StockCardPerp] connect requested — Privy/HL wiring Sprint-2");
    onConnect?.("STUB_WALLET_HL", "hyperliquid");
  }, [onConnect]);

  const handleSubmit = useCallback(() => {
    const sizeNum = Number(size);
    const notional = Number.isFinite(sizeNum)
      ? sizeNum * Number(tickerState.ticker?.priceUsd ?? "0")
      : 0;
    const margin_required = notional / Math.max(1, leverage);
    // mockBalance is not threaded here (perp uses HL margin) — but expose hook anyway
    if (Number.isFinite(margin_required) && margin_required <= 0) {
      onInsufficientBalance?.(margin_required, 0, "USDC");
      return;
    }
    console.info("[StockCardPerp] trade intent", {
      affiliateBuilderCode,
      mode: "perp" as const,
      side,
      symbol,
      size,
      leverage,
      margin,
      tp: tpEnabled ? tpPrice : undefined,
      sl: slEnabled ? slPrice : undefined,
    });
    onTradeIntent?.({ mode: "perp", side, symbol, size });
  }, [
    affiliateBuilderCode,
    side,
    symbol,
    size,
    leverage,
    margin,
    tpEnabled,
    slEnabled,
    tpPrice,
    slPrice,
    tickerState.ticker?.priceUsd,
    onInsufficientBalance,
    onTradeIntent,
  ]);

  // Story-driven geoblock branch.
  if (forcedStatus === "geoblocked") {
    onGeoblocked?.("US");
    return (
      <Card
        className="w-full max-w-[420px] border border-warning-200 bg-content1"
        data-testid={testId}
        aria-label={ariaLabel ?? `Perp trade card for ${symbol}`}
      >
        <CardBody>
          <p className="text-base font-semibold text-warning">
            Region not supported
          </p>
          <p className="text-sm text-default-500">
            Synthetic perpetuals are unavailable in your region.
          </p>
        </CardBody>
      </Card>
    );
  }

  const accentStyle = brand?.accent
    ? ({ "--stockcard-accent": brand.accent } as React.CSSProperties)
    : undefined;
  const builderFeeBps = fees?.builderFeeBps ?? 10;

  const showDisconnected = forcedStatus === "disconnected" || !isConnected;
  const approvalsNeeded = !showDisconnected && (!agentOk || !builderOk);

  return (
    <Card
      className={clsx(
        "w-full max-w-[460px] border border-default-200 bg-content1",
        display?.density === "mini" && "max-w-[340px]",
        display?.density === "pro" && "max-w-[520px]",
      )}
      style={accentStyle}
      data-testid={testId}
      aria-label={ariaLabel ?? `Perp trade card for ${symbol}`}
    >
      {/* §1 — Header: ticker + price */}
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
            <span className="rounded bg-default-200 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider">
              Perp
            </span>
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
        {/* §2 — Side: Long / Short */}
        <Tabs
          aria-label="Perp side"
          selectedKey={side}
          onSelectionChange={(key) => setSide(String(key) as Side)}
          variant="solid"
          color={side === "long" ? "success" : "danger"}
          size="sm"
        >
          <Tab key="long" title="Long" />
          <Tab key="short" title="Short" />
        </Tabs>

        {/* §3 — Size input */}
        <Input
          type="number"
          label={`Size (${symbol})`}
          value={size}
          onValueChange={setSize}
          placeholder="0.00"
          inputMode="decimal"
          aria-label="Perp size"
        />

        {/* §4 — Leverage slider */}
        <div className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between text-xs">
            <span className="text-default-500">Leverage</span>
            <span className="font-medium tabular-nums">{leverage}×</span>
          </div>
          <Slider
            aria-label="Leverage"
            size="sm"
            minValue={1}
            maxValue={maxLeverage}
            step={perpOpts?.leverageStep ?? 1}
            value={leverage}
            onChange={(v) => setLeverage(Array.isArray(v) ? v[0] : v)}
            marks={[
              { value: 1, label: "1×" },
              { value: Math.floor(maxLeverage / 2), label: `${Math.floor(maxLeverage / 2)}×` },
              { value: maxLeverage, label: `${maxLeverage}×` },
            ]}
          />
        </div>

        {/* §5 — Margin: Cross / Isolated */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-default-500">Margin</span>
          <Tabs
            aria-label="Margin mode"
            selectedKey={margin}
            onSelectionChange={(k) => setMargin(String(k) as Margin)}
            size="sm"
          >
            <Tab key="cross" title="Cross" />
            <Tab key="isolated" title="Isolated" />
          </Tabs>
        </div>

        {/* §6 — TP / SL */}
        <div className="flex flex-col gap-2 rounded-md border border-default-200 p-2">
          <div className="flex items-center justify-between text-xs">
            <span>Take Profit</span>
            <Switch
              size="sm"
              aria-label="Enable take profit"
              isSelected={tpEnabled}
              onValueChange={setTpEnabled}
            />
          </div>
          {tpEnabled && (
            <Input
              size="sm"
              type="number"
              placeholder="TP price (USD)"
              value={tpPrice}
              onValueChange={setTpPrice}
              aria-label="Take profit price"
            />
          )}
          <div className="flex items-center justify-between text-xs">
            <span>Stop Loss</span>
            <Switch
              size="sm"
              aria-label="Enable stop loss"
              isSelected={slEnabled}
              onValueChange={setSlEnabled}
            />
          </div>
          {slEnabled && (
            <Input
              size="sm"
              type="number"
              placeholder="SL price (USD)"
              value={slPrice}
              onValueChange={setSlPrice}
              aria-label="Stop loss price"
            />
          )}
        </div>

        {/* §7 — Quote / fees */}
        <div className="rounded-md bg-default-100 p-2 text-xs">
          {quoteState.status === "loading" && <span>Fetching quote…</span>}
          {quoteState.status === "idle" && <span>Enter a size to see the quote</span>}
          {quoteState.status === "error" && (
            <span className="text-danger">Quote failed: {quoteState.error?.message}</span>
          )}
          {quoteState.status === "ready" && quoteState.quote && (
            <div className="flex flex-col gap-1 tabular-nums">
              <div className="flex justify-between">
                <span>Notional</span>
                <span>${formatPrice(quoteState.quote.outputAmount)}</span>
              </div>
              <div className="flex justify-between text-default-500">
                <span>Builder Fee</span>
                <span>{(builderFeeBps / 100).toFixed(2)}%</span>
              </div>
              <div className="flex justify-between text-default-500">
                <span>Est. Margin</span>
                <span>
                  $
                  {formatPrice(
                    (
                      Number(quoteState.quote.outputAmount) / Math.max(1, leverage)
                    ).toFixed(2),
                  )}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* §8 — Approval gates + CTA */}
        {showDisconnected ? (
          <Button color="primary" onPress={handleConnect} fullWidth>
            Connect Wallet
          </Button>
        ) : approvalsNeeded ? (
          <div className="flex flex-col gap-2">
            {!agentOk && (
              <Button
                size="sm"
                variant="bordered"
                onPress={handleApproveAgent}
                fullWidth
              >
                Approve Agent Wallet
              </Button>
            )}
            {!builderOk && (
              <Button
                size="sm"
                variant="bordered"
                onPress={handleApproveBuilderFee}
                fullWidth
              >
                Approve Builder Fee ({(builderFeeBps / 100).toFixed(2)}%)
              </Button>
            )}
          </div>
        ) : (
          <Button
            color={side === "long" ? "success" : "danger"}
            onPress={handleSubmit}
            fullWidth
            isDisabled={!size || Number(size) <= 0}
          >
            {side === "long" ? `Long ${symbol}` : `Short ${symbol}`} · {leverage}×
          </Button>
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

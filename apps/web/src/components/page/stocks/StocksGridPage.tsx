/**
 * StocksGridPage — `NEXT_PUBLIC_LIBERFI_STOCKS_BETA` preview surface.
 *
 * Renders a 3-column grid of <StockCardMini /> for a hardcoded set of
 * S&P-leader tickers. Clicking any tile opens a modal hosting the full
 * <StockCardCombo /> (Spot ↔ Perp tab). All data flows through an
 * in-memory mock provider — no chain RPC, no real signing.
 *
 * Gating happens at the call site (StocksTab → flag check). When the
 * env flag is unset/false, the Sprint-1 `<StocksComingSoon />` empty
 * state is rendered instead. This file is purely additive — turning
 * the flag off restores the pre-existing behavior.
 *
 * See:
 *   - 07-onchain-stocks-research/00-evaluation-memo.md §6 + §7
 *   - packages/ui-stocks/src/components/StockCard/*
 */

"use client";

import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
  useDisclosure,
} from "@heroui/react";
import { useMemo, useState } from "react";
import {
  StockCardCombo,
  StockCardMini,
  createMockStockProvider,
} from "@liberfi/ui-stocks";

const SAMPLE_TICKERS = ["AAPL", "TSLA", "NVDA", "MSFT", "GOOG", "META"] as const;

const PRICE_HINT: Record<string, { price: number; change24hBps: number }> = {
  AAPL: { price: 192.34, change24hBps: 84 },
  TSLA: { price: 248.5, change24hBps: 321 },
  NVDA: { price: 920.18, change24hBps: -142 },
  MSFT: { price: 421.06, change24hBps: 28 },
  GOOG: { price: 168.22, change24hBps: 56 },
  META: { price: 502.71, change24hBps: -67 },
};

export interface StocksGridPageProps {
  /** Override the ticker grid (e.g. for testing). */
  tickers?: readonly string[];
  className?: string;
}

export function StocksGridPage({
  tickers = SAMPLE_TICKERS,
  className,
}: StocksGridPageProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const { isOpen, onOpen, onClose } = useDisclosure();

  // Single shared spot / perp providers for the whole grid.
  // For real prices per-ticker we still call `getTicker(symbol)` which
  // round-trips through `PRICE_HINT` via `priceForTicker` below.
  const providersByTicker = useMemo(() => {
    const map: Record<
      string,
      ReturnType<typeof createMockStockProvider>
    > = {};
    for (const t of tickers) {
      const hint = PRICE_HINT[t] ?? { price: 100, change24hBps: 0 };
      map[`${t}:spot`] = createMockStockProvider({
        mode: "spot",
        chain: "solana",
        price: hint.price,
        change24hBps: hint.change24hBps,
      });
      map[`${t}:perp`] = createMockStockProvider({
        mode: "perp",
        chain: "hyperliquid",
        price: hint.price * 1.0002,
        change24hBps: hint.change24hBps + 2,
      });
    }
    return map;
  }, [tickers]);

  const handleSelect = (ticker: string) => {
    setSelected(ticker);
    onOpen();
  };

  return (
    <div className={className}>
      <div className="flex flex-col gap-2 px-4 pt-4 lg:px-8">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-semibold text-white">Stocks (Beta)</h1>
          <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-amber-300">
            Preview
          </span>
        </div>
        <p className="rounded-md border border-white/10 bg-white/[0.03] p-2 text-xs leading-relaxed text-white/70">
          xStocks / Hyperliquid HIP-3 — synthetic exposure. Not available in
          US/UK/CA/AU. Mock data only; trading is disabled in this preview.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3 lg:px-8">
        {tickers.map((ticker) => (
          <button
            key={ticker}
            type="button"
            className="text-left transition-transform hover:scale-[1.01] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            onClick={() => handleSelect(ticker)}
            aria-label={`Open trade card for ${ticker}`}
          >
            <StockCardMini
              symbol={ticker}
              spotProvider={providersByTicker[`${ticker}:spot`]}
              perpProvider={providersByTicker[`${ticker}:perp`]}
              testId={`stocks-grid-${ticker.toLowerCase()}`}
            />
          </button>
        ))}
      </div>

      <Modal
        isOpen={isOpen}
        onClose={() => {
          onClose();
          setSelected(null);
        }}
        size="lg"
        backdrop="blur"
        aria-label={selected ? `Trade ${selected}` : "Trade"}
      >
        <ModalContent>
          {(close) => (
            <>
              <ModalHeader className="flex items-center justify-between">
                <span>{selected ?? ""}</span>
                <Button size="sm" variant="light" onPress={close}>
                  Close
                </Button>
              </ModalHeader>
              <ModalBody className="pb-6">
                {selected && (
                  <StockCardCombo
                    symbol={selected}
                    affiliateBuilderCode="liberfi-beta"
                    spotProvider={providersByTicker[`${selected}:spot`]}
                    perpProvider={providersByTicker[`${selected}:perp`]}
                    initialMode="spot"
                    syncToUrl={false}
                    isConnected={false}
                    perpOpts={{ defaultLeverage: 5, maxLeverage: 50 }}
                    fees={{ platformFeeBps: 25, builderFeeBps: 10 }}
                  />
                )}
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
}

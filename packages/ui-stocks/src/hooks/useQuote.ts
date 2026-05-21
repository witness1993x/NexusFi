import { useEffect, useRef, useState } from "react";
import type {
  AssetProvider,
  AssetSymbol,
  Quote,
  Side,
} from "../types/AssetProvider";

export type UseQuoteState =
  | { status: "idle"; quote: null; error: null }
  | { status: "loading"; quote: null; error: null }
  | { status: "ready"; quote: Quote; error: null }
  | { status: "error"; quote: null; error: Error };

export interface UseQuoteArgs {
  provider?: AssetProvider;
  symbol?: AssetSymbol;
  side: Side;
  /** Stringified amount; empty / "0" skips fetch. */
  size: string;
  /** Polling interval (ms); default 4000. */
  refreshMs?: number;
}

/**
 * Pulls a fresh quote on input change and refreshes every `refreshMs`
 * to defeat stale routes. Mirrors prediction-template's quote pattern.
 */
export function useQuote({
  provider,
  symbol,
  side,
  size,
  refreshMs = 4000,
}: UseQuoteArgs): UseQuoteState {
  const [state, setState] = useState<UseQuoteState>({
    status: "idle",
    quote: null,
    error: null,
  });
  const lastReqId = useRef(0);

  useEffect(() => {
    if (!provider || !symbol) return;
    const sizeNum = Number(size);
    if (!size || !Number.isFinite(sizeNum) || sizeNum <= 0) {
      setState({ status: "idle", quote: null, error: null });
      return;
    }

    setState({ status: "loading", quote: null, error: null });
    let cancelled = false;

    const tick = async () => {
      const id = ++lastReqId.current;
      try {
        const q = await provider.getQuote(symbol, side, size);
        if (cancelled || id !== lastReqId.current) return;
        setState({ status: "ready", quote: q, error: null });
      } catch (err) {
        if (cancelled || id !== lastReqId.current) return;
        setState({
          status: "error",
          quote: null,
          error: err instanceof Error ? err : new Error(String(err)),
        });
      }
    };

    void tick();
    const handle = setInterval(tick, refreshMs);
    return () => {
      cancelled = true;
      clearInterval(handle);
    };
  }, [provider, symbol, side, size, refreshMs]);

  return state;
}

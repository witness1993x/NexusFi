import { useEffect, useState } from "react";
import type { AssetProvider, AssetSymbol, Ticker } from "../types/AssetProvider";

export type UseTickerState =
  | { status: "loading"; ticker: null; error: null }
  | { status: "ready"; ticker: Ticker; error: null }
  | { status: "error"; ticker: null; error: Error };

/**
 * Subscribe to the provider's ticker stream for `symbol`.
 * Auto-unsubscribes on unmount / provider change.
 */
export function useTicker(
  provider: AssetProvider | undefined,
  symbol: AssetSymbol | undefined,
): UseTickerState {
  const [state, setState] = useState<UseTickerState>({
    status: "loading",
    ticker: null,
    error: null,
  });

  useEffect(() => {
    if (!provider || !symbol) {
      setState({ status: "loading", ticker: null, error: null });
      return;
    }

    setState({ status: "loading", ticker: null, error: null });
    let cancelled = false;

    let unsubscribe = () => {};
    try {
      unsubscribe = provider.subscribeTicker(symbol, (t) => {
        if (!cancelled) {
          setState({ status: "ready", ticker: t, error: null });
        }
      });
    } catch (err) {
      setState({
        status: "error",
        ticker: null,
        error: err instanceof Error ? err : new Error(String(err)),
      });
    }

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [provider, symbol]);

  return state;
}

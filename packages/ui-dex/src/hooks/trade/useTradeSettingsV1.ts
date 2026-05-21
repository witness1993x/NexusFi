"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * TOK-2 Buy/Sell slippage / priority fee / MEV popover settings.
 *
 * This hook is intentionally decoupled from the legacy preset-based
 * `tradeSettingsAtom` (which is per-chain + per-preset). It backs the new
 * gear-icon popover on the token-detail trade form with a single, flat
 * preferences object persisted in localStorage so the user's preferred
 * slippage / priority fee / MEV / RPC / tip survives a refresh.
 *
 * Wiring this back into actual swap submission is out of scope for the
 * popover task — the popover only captures user intent. See
 * `MarketBuyForm.tsx` for where the legacy preset values are still read.
 */

export type PriorityFeePreset = "low" | "normal" | "high" | "custom";

export interface TradeSettingsV1 {
  /** Slippage in basis points. 100 = 1%. Default 100. */
  slippageBps: number;
  /** Which named priority fee tier the user picked. */
  priorityFee: PriorityFeePreset;
  /** Custom priority fee in lamports — only used when priorityFee === "custom". */
  priorityFeeLamports?: number;
  /** Jito relay / anti-MEV on/off. Default true. */
  mevEnabled: boolean;
  /** Optional custom RPC endpoint. */
  rpcUrl?: string;
  /** Optional explicit Jito tip in lamports. */
  tipLamports?: number;
}

export const STORAGE_KEY = "liberfi:trade:settings:v1";

export const DEFAULT_TRADE_SETTINGS_V1: TradeSettingsV1 = {
  slippageBps: 100, // 1%
  priorityFee: "normal",
  mevEnabled: true,
};

/** Lamports presets shown next to the Low/Normal/High buttons. */
export const PRIORITY_FEE_LAMPORTS: Record<Exclude<PriorityFeePreset, "custom">, number> = {
  low: 100_000, // ~0.0001 SOL
  normal: 500_000, // ~0.0005 SOL
  high: 2_000_000, // ~0.002 SOL
};

function readFromStorage(): TradeSettingsV1 {
  if (typeof window === "undefined") return DEFAULT_TRADE_SETTINGS_V1;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_TRADE_SETTINGS_V1;
    const parsed = JSON.parse(raw) as Partial<TradeSettingsV1>;
    return { ...DEFAULT_TRADE_SETTINGS_V1, ...parsed };
  } catch {
    return DEFAULT_TRADE_SETTINGS_V1;
  }
}

function writeToStorage(value: TradeSettingsV1) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    // Fan out to listeners in the same tab (storage event only fires cross-tab).
    window.dispatchEvent(new CustomEvent("liberfi:trade-settings-v1:changed"));
  } catch (e) {
    console.error("Failed to persist trade settings", e);
  }
}

export function isDefaultTradeSettings(s: TradeSettingsV1): boolean {
  return (
    s.slippageBps === DEFAULT_TRADE_SETTINGS_V1.slippageBps &&
    s.priorityFee === DEFAULT_TRADE_SETTINGS_V1.priorityFee &&
    s.priorityFeeLamports === undefined &&
    s.mevEnabled === DEFAULT_TRADE_SETTINGS_V1.mevEnabled &&
    !s.rpcUrl &&
    s.tipLamports === undefined
  );
}

export function useTradeSettings(): {
  settings: TradeSettingsV1;
  update: (patch: Partial<TradeSettingsV1>) => void;
  reset: () => void;
  isDefault: boolean;
} {
  const [settings, setSettings] = useState<TradeSettingsV1>(DEFAULT_TRADE_SETTINGS_V1);

  // Hydrate from storage after mount to avoid SSR hydration mismatch.
  useEffect(() => {
    setSettings(readFromStorage());
    const onChange = () => setSettings(readFromStorage());
    window.addEventListener("liberfi:trade-settings-v1:changed", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("liberfi:trade-settings-v1:changed", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  const update = useCallback((patch: Partial<TradeSettingsV1>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      writeToStorage(next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setSettings(DEFAULT_TRADE_SETTINGS_V1);
    writeToStorage(DEFAULT_TRADE_SETTINGS_V1);
  }, []);

  return { settings, update, reset, isDefault: isDefaultTradeSettings(settings) };
}

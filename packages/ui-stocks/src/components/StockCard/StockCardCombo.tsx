/**
 * StockCardCombo — Spot ↔ Perp tab switcher (Sprint-1 variant 2.4).
 *
 * Wraps StockCardSpot + StockCardPerp under a tab control. URL state
 * is synced to `?mode=spot|perp` so deep-links + browser back/forward
 * behave naturally inside Liberfi shell or third-party embed.
 *
 * The host page can pass `initialMode` to override the URL/default,
 * which is the path used inside modal dialogs that don't own the URL.
 *
 * Reference: storybook-stockcard-spec.md §3.4 + 00-evaluation-memo §6.2.
 */

import { Card, CardBody, CardHeader, Tab, Tabs } from "@heroui/react";
import { useCallback, useEffect, useState } from "react";
import type { StockCardProps } from "../../types/StockCard.types";
import { StockCardSpot } from "./StockCardSpot";
import { StockCardPerp } from "./StockCardPerp";

export interface StockCardComboProps
  extends Omit<StockCardProps, "mode"> {
  /** Initial selected mode; falls back to URL `?mode=` then "spot". */
  initialMode?: "spot" | "perp";
  /** Sync mode to window URL `?mode=`. Default true; turn off inside modals. */
  syncToUrl?: boolean;
  /** Stub: pretend wallet is connected (passes through to children). */
  isConnected?: boolean;
}

function readUrlMode(): "spot" | "perp" | null {
  if (typeof window === "undefined") return null;
  try {
    const v = new URL(window.location.href).searchParams.get("mode");
    return v === "spot" || v === "perp" ? v : null;
  } catch {
    return null;
  }
}

function writeUrlMode(mode: "spot" | "perp") {
  if (typeof window === "undefined") return;
  try {
    const u = new URL(window.location.href);
    u.searchParams.set("mode", mode);
    window.history.replaceState({}, "", u.toString());
  } catch {
    // best-effort, ignored
  }
}

export function StockCardCombo({
  initialMode,
  syncToUrl = true,
  isConnected,
  onModeChange,
  ...rest
}: StockCardComboProps) {
  const [mode, setMode] = useState<"spot" | "perp">(() => {
    if (initialMode) return initialMode;
    return (syncToUrl && readUrlMode()) || "spot";
  });

  useEffect(() => {
    if (syncToUrl) writeUrlMode(mode);
  }, [mode, syncToUrl]);

  const handleSelectionChange = useCallback(
    (key: React.Key) => {
      const next = String(key) as "spot" | "perp";
      setMode(next);
      onModeChange?.(next);
    },
    [onModeChange],
  );

  return (
    <Card
      className="w-full max-w-[480px] border border-default-200 bg-content1"
      data-testid={rest.testId}
      aria-label={rest["aria-label"] ?? `Combo trade card for ${rest.symbol}`}
    >
      <CardHeader className="pb-0">
        <Tabs
          aria-label="Spot / Perp"
          selectedKey={mode}
          onSelectionChange={handleSelectionChange}
          variant="underlined"
          color="primary"
          size="sm"
          fullWidth
        >
          <Tab key="spot" title="Spot" />
          <Tab key="perp" title="Perp" />
        </Tabs>
      </CardHeader>
      <CardBody className="pt-2">
        {mode === "spot" ? (
          <StockCardSpot {...rest} isConnected={isConnected} />
        ) : (
          <StockCardPerp {...rest} isConnected={isConnected} />
        )}
      </CardBody>
    </Card>
  );
}

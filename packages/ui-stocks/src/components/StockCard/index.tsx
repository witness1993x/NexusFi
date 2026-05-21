/**
 * <StockCard /> — root dispatcher.
 *
 * Selects the correct sub-variant by `mode`:
 *   - mini → StockCardMini
 *   - spot → StockCardSpot
 *   - perp / combo / terminal → Sprint-1+ stubs (renders placeholder)
 */

import * as React from "react";
import { Card, CardBody } from "@heroui/react";
import { StockCardMini } from "./StockCardMini";
import { StockCardSpot } from "./StockCardSpot";
import type { StockCardProps } from "../../types/StockCard.types";

void React;

export function StockCard(props: StockCardProps) {
  switch (props.mode) {
    case "mini":
      return <StockCardMini {...props} />;
    case "spot":
      return <StockCardSpot {...props} />;
    case "perp":
    case "combo":
    case "terminal":
    default:
      return (
        <Card
          className="w-full max-w-[420px] border border-default-200 bg-content1"
          data-testid={props.testId}
          aria-label={props["aria-label"] ?? `Stock card for ${props.symbol}`}
        >
          <CardBody>
            <p className="text-sm font-medium">
              {props.mode === "perp"
                ? "Perp"
                : props.mode === "combo"
                  ? "Spot/Perp Combo"
                  : "Terminal"}{" "}
              variant arrives in Sprint 1+.
            </p>
            <p className="text-xs text-default-500">
              Symbol: {props.symbol}
            </p>
          </CardBody>
        </Card>
      );
  }
}

export { StockCardMini } from "./StockCardMini";
export { StockCardSpot } from "./StockCardSpot";

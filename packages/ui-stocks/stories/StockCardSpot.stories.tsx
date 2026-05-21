import type { Meta, StoryObj } from "@storybook/react";
import { StockCardSpot } from "../src/components/StockCard/StockCardSpot";
import { createMockProvider } from "./mockProvider";

const meta = {
  title: "StockCard/Spot",
  component: StockCardSpot,
} satisfies Meta<typeof StockCardSpot>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {
  args: {
    symbol: "TSLA",
    affiliateBuilderCode: "liberfi-demo",
    spotProvider: createMockProvider({ price: 248.5, change24hBps: 321 }),
    isConnected: true,
  },
} satisfies Story;

export const Disconnected = {
  args: {
    symbol: "TSLA",
    affiliateBuilderCode: "liberfi-demo",
    spotProvider: createMockProvider({ price: 248.5, change24hBps: 321 }),
    isConnected: false,
    status: "disconnected",
  },
} satisfies Story;

export const Geoblocked = {
  args: {
    symbol: "TSLA",
    affiliateBuilderCode: "liberfi-demo",
    spotProvider: createMockProvider({ price: 248.5, change24hBps: 321 }),
    status: "geoblocked",
  },
} satisfies Story;

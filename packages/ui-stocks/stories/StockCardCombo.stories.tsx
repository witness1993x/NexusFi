import type { Meta, StoryObj } from "@storybook/react";
import { StockCardCombo } from "../src/components/StockCard/StockCardCombo";
import { createMockProvider } from "./mockProvider";

const meta = {
  title: "StockCard/Combo",
  component: StockCardCombo,
} satisfies Meta<typeof StockCardCombo>;

export default meta;

type Story = StoryObj<typeof meta>;

const spotProvider = createMockProvider({
  mode: "spot",
  chain: "solana",
  price: 248.5,
  change24hBps: 321,
});
const perpProvider = createMockProvider({
  mode: "perp",
  chain: "hyperliquid",
  price: 248.55,
  change24hBps: 318,
});

export const SpotDefault = {
  args: {
    symbol: "TSLA",
    affiliateBuilderCode: "liberfi-demo",
    spotProvider,
    perpProvider,
    initialMode: "spot",
    syncToUrl: false,
    isConnected: true,
  },
} satisfies Story;

export const PerpDefault = {
  args: {
    symbol: "TSLA",
    affiliateBuilderCode: "liberfi-demo",
    spotProvider,
    perpProvider,
    initialMode: "perp",
    syncToUrl: false,
    isConnected: true,
  },
} satisfies Story;

export const Disconnected = {
  args: {
    symbol: "NVDA",
    affiliateBuilderCode: "liberfi-demo",
    spotProvider,
    perpProvider,
    initialMode: "spot",
    syncToUrl: false,
    isConnected: false,
  },
} satisfies Story;

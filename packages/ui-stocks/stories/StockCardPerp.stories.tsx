import type { Meta, StoryObj } from "@storybook/react";
import { StockCardPerp } from "../src/components/StockCard/StockCardPerp";
import { createMockProvider } from "./mockProvider";

const meta = {
  title: "StockCard/Perp",
  component: StockCardPerp,
} satisfies Meta<typeof StockCardPerp>;

export default meta;

type Story = StoryObj<typeof meta>;

const perpProvider = createMockProvider({
  mode: "perp",
  chain: "hyperliquid",
  price: 248.5,
  change24hBps: 321,
});

export const Default = {
  args: {
    symbol: "TSLA",
    affiliateBuilderCode: "liberfi-demo",
    perpProvider,
    isConnected: true,
    agentApproved: true,
    builderFeeApproved: true,
    perpOpts: { defaultLeverage: 5, maxLeverage: 50 },
  },
} satisfies Story;

export const Disconnected = {
  args: {
    symbol: "TSLA",
    affiliateBuilderCode: "liberfi-demo",
    perpProvider,
    isConnected: false,
    status: "disconnected",
  },
} satisfies Story;

export const ApprovalGate = {
  args: {
    symbol: "AAPL",
    affiliateBuilderCode: "liberfi-demo",
    perpProvider,
    isConnected: true,
    agentApproved: false,
    builderFeeApproved: false,
  },
} satisfies Story;

export const HighLeverage = {
  args: {
    symbol: "NVDA",
    affiliateBuilderCode: "liberfi-demo",
    perpProvider,
    isConnected: true,
    agentApproved: true,
    builderFeeApproved: true,
    perpOpts: { defaultLeverage: 25, maxLeverage: 50 },
  },
} satisfies Story;

export const Geoblocked = {
  args: {
    symbol: "TSLA",
    affiliateBuilderCode: "liberfi-demo",
    perpProvider,
    status: "geoblocked",
  },
} satisfies Story;

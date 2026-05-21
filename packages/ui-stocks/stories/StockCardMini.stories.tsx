import type { Meta, StoryObj } from "@storybook/react";
import { StockCardMini } from "../src/components/StockCard/StockCardMini";
import { createMockProvider } from "./mockProvider";

const meta = {
  title: "StockCard/Mini",
  component: StockCardMini,
} satisfies Meta<typeof StockCardMini>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {
  args: {
    symbol: "TSLA",
    spotProvider: createMockProvider({ price: 248.5, change24hBps: 321 }),
  },
} satisfies Story;

export const Loading = {
  args: {
    symbol: "TSLA",
    spotProvider: createMockProvider({ loadingMs: 1_000_000 }),
  },
} satisfies Story;

export const Error = {
  args: {
    symbol: "TSLA",
    spotProvider: createMockProvider({ failTicker: true }),
  },
} satisfies Story;

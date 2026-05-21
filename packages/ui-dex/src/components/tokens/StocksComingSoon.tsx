import clsx from "clsx";
import { Button } from "@heroui/react";

/**
 * StocksComingSoon
 * ---------------------------------------------------------------------
 * Empty state for the Stocks tab while tokenized equities are not yet
 * live. Replaces the generic "no data" placeholder so the surface reads
 * intentionally idle instead of broken.
 *
 * Visual direction: holding the Liberfi Axiom dark canvas, but using a
 * single warm-amber accent dot (kept distinct from the lime brand CTA)
 * and tabular caption styling consistent with the design tokens.
 */
export type StocksComingSoonProps = {
  className?: string;
};

export function StocksComingSoon({ className }: StocksComingSoonProps) {
  return (
    <div
      className={clsx(
        "flex w-full items-center justify-center py-16 lg:py-24",
        className,
      )}
    >
      <div className="flex max-w-[420px] flex-col items-center gap-4 text-center">
        <span
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-white/70"
          aria-hidden="true"
        >
          <span className="size-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]" />
          Coming Soon
        </span>

        <h2 className="text-2xl font-semibold text-white">
          Stocks Coming Soon
        </h2>

        <p className="text-sm leading-relaxed text-white/60">
          Tokenized US equities launching Q3 2026. Get notified the moment
          AAPL, TSLA, and NVDA mirror onto Solana — no wrapped tickers,
          no clipped hours.
        </p>

        <Button
          color="primary"
          variant="flat"
          size="md"
          radius="full"
          className="mt-2 font-medium"
          // TODO(spot-stocks): wire to subscription endpoint when available
          onPress={() => {
            // no-op placeholder
          }}
        >
          Notify Me
        </Button>
      </div>
    </div>
  );
}

import { ChevronLeftIcon, useRouter } from "@liberfi/ui-base";
import { useTokenQuery } from "@liberfi.io/react";
import type { Chain } from "@liberfi.io/types";

export interface TokenDetailBreadcrumbProps {
  chain: Chain;
  address: string;
}

/**
 * TokenDetailBreadcrumb
 * ---------------------------------------------------------------------
 * Slim 32px bar above the token header providing a back path to Discover
 * and a contextual trail. Renders as: ← Discover / Trending / $JLP
 *
 * - "Discover" is interactive → router.push("/") to land back on the
 *   token list.
 * - "Trending" is an inert segment for now (we don't yet track which
 *   list the user arrived from). TODO(token-detail): wire to referrer
 *   atom once list-origin tracking lands.
 * - The token ticker is the current page and intentionally non-navigable.
 */
export function TokenDetailBreadcrumb({
  chain,
  address,
}: TokenDetailBreadcrumbProps) {
  const { navigate } = useRouter();
  const { data: token } = useTokenQuery({ chain, address });
  const symbol = token?.symbol;

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex h-8 min-h-8 items-center gap-1 border-b border-border-subtle px-4 text-xs text-foreground-500"
    >
      <button
        type="button"
        onClick={() => navigate("/")}
        className="-ml-1 inline-flex items-center gap-1 rounded px-1 py-0.5 transition-colors hover:bg-content2 hover:text-foreground"
      >
        <ChevronLeftIcon width={14} height={14} aria-hidden="true" />
        <span>Discover</span>
      </button>

      <Separator />

      <span className="text-foreground-500">Trending</span>

      <Separator />

      <span className="text-foreground" aria-current="page">
        {symbol ? `$${symbol}` : "—"}
      </span>
    </nav>
  );
}

function Separator() {
  return (
    <span aria-hidden="true" className="text-foreground-400">
      /
    </span>
  );
}

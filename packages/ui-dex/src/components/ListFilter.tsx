import { FilterIcon } from "../assets/icons";
import { useTranslation } from "@liberfi/ui-base";
import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
  useDisclosure,
} from "@heroui/react";
import clsx from "clsx";
import { PropsWithChildren, useCallback } from "react";

export type ListFilterProps = PropsWithChildren<{
  active?: boolean;
  onApply?: () => void;
  onClear?: () => void;
  onClose?: () => void;
}>;

/**
 * ListFilter
 * ---------------------------------------------------------------------
 * Filter affordance rendered as a popover anchored to the trigger. The
 * upstream implementation broke for two reasons:
 *   1. The trigger button was sized at w-4 h-4 (16px) with no padding,
 *      which made the hit area effectively unreachable on touch and
 *      easy to mis-click on desktop.
 *   2. The popover content rendered behind the table's sticky header
 *      because there was no explicit z-index bump on the portal layer.
 *
 * Fix: enlarge the trigger to a 28px square with an inner 16px icon,
 * keep the popover but force it above sticky table chrome via a
 * portalContainer-agnostic z-50 wrapper, and prevent body scroll lock
 * with shouldCloseOnInteractOutside so the panel actually receives the
 * open intent.
 *
 * TODO(filter): once design ships the canonical filter spec, replace
 * the children placeholder with explicit Min Liquidity / Min MCap /
 * Min Volume / Min 24h Txns inputs.
 */
export function ListFilter({
  children,
  active = false,
  onApply,
  onClear,
  onClose,
}: ListFilterProps) {
  const { t } = useTranslation();

  const { isOpen, onOpenChange, onClose: closeFilter } = useDisclosure();

  const handleApply = useCallback(() => {
    onApply?.();
    closeFilter();
  }, [onApply, closeFilter]);

  const handleClear = useCallback(() => {
    onClear?.();
  }, [onClear]);

  return (
    <Popover
      placement="bottom-end"
      onClose={onClose}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      shouldCloseOnInteractOutside={() => true}
      triggerScaleOnOpen={false}
      offset={8}
    >
      <PopoverTrigger>
        <Button
          isIconOnly
          aria-label={t("extend.token_list.filters.apply")}
          className={clsx(
            // Enlarge from 16px to 28px so the trigger is actually clickable.
            "flex h-7 min-h-7 w-7 min-w-7 items-center justify-center",
            "rounded-md bg-transparent hover:bg-content2",
            active ? "text-bullish" : "text-neutral",
          )}
          disableRipple
        >
          <FilterIcon />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        // Force popover above the table's sticky header (which sits
        // around z-20 in the StyledTable container) and constrain width
        // so it doesn't collapse to the trigger size.
        className="z-50 rounded-lg bg-content2 p-4 shadow-lg"
      >
        <div className="w-[326px]">
          {children}
          <div className="mt-6 flex w-full items-center justify-center gap-2.5">
            <Button
              size="sm"
              className={clsx(
                "flex basis-[calc(25%-5px)]",
                "border-1 border-content3 bg-transparent text-neutral",
              )}
              onPress={handleClear}
              disableRipple
            >
              {t("extend.token_list.filters.clear")}
            </Button>
            <Button
              size="sm"
              color="primary"
              className={clsx("flex basis-[calc(75%-5px)]")}
              onPress={handleApply}
              disableRipple
            >
              {t("extend.token_list.filters.apply")}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

import { Button } from "@heroui/react";
import clsx from "clsx";
import { PropsWithChildren } from "react";
import { useAtomValue } from "jotai";
import { layoutAtom } from "@liberfi/ui-base";

export type TokenListTabProps = PropsWithChildren<{
  active?: boolean;
  label: string;
  action?: () => void;
  icon?: React.ReactNode;
  layout?: "desktop" | "mobile";
}>;

export function TokenListTab({ label, action, icon, active, children, layout }: TokenListTabProps) {
  const appLayout = useAtomValue(layoutAtom);

  return (
    <>
      {/* desktop */}
      {layout !== "mobile" && appLayout === "desktop" && (
        <div
          className={clsx(
            "hidden lg:flex h-10 px-4 items-center gap-2.5 rounded-lg",
            active && "bg-content1",
          )}
        >
          <Button
            className={clsx(
              "flex min-h-0 min-w-0 w-auto h-auto px-0 text-sm font-semibold bg-transparent shrink-0 rounded-none",
              active ? "text-foreground" : "text-neutral",
            )}
            startContent={icon}
            onPress={action}
            disableRipple
          >
            {label}
          </Button>
          {children}
        </div>
      )}

      {/* mobile — icon-only chips erase context. Stack icon + label and
          surface an active underline so the current tab is unmistakable. */}
      {(layout === "mobile" || appLayout !== "desktop") && (
        <button
          type="button"
          onClick={action}
          aria-pressed={active}
          aria-label={label}
          className={clsx(
            "relative flex flex-col items-center justify-center gap-0.5",
            "h-12 min-w-12 px-2 pt-1.5 pb-0",
            "bg-transparent transition-colors",
            active ? "text-bullish" : "text-neutral",
          )}
        >
          <span className="flex h-5 w-5 items-center justify-center">
            {icon}
          </span>
          <span
            className={clsx(
              "text-[11px] leading-3",
              active ? "font-medium" : "font-normal",
            )}
          >
            {label}
          </span>
          {/* 2px underline indicator — the only thing that reads as
              "selected" once labels exist beneath every icon. */}
          <span
            aria-hidden="true"
            className={clsx(
              "absolute bottom-0 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full transition-opacity",
              active ? "bg-bullish opacity-100" : "opacity-0",
            )}
          />
        </button>
      )}
    </>
  );
}

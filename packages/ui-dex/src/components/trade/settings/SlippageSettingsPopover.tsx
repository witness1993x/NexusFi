"use client";

import { ReactNode, useState } from "react";
import { clsx } from "clsx";
import {
  Button,
  Input,
  NumberInput,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Switch,
} from "@heroui/react";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  SettingsIcon,
  ShieldPlusIcon,
  SlippageIcon,
  useTranslation,
  ZapFastIcon,
} from "@liberfi/ui-base";
import {
  PRIORITY_FEE_LAMPORTS,
  PriorityFeePreset,
  useTradeSettings,
} from "../../../hooks";

/**
 * TOK-2 / TC-W-DETAIL-04 / TC-W-QB-06
 *
 * Gear icon + popover that lets the user override slippage, priority fee,
 * MEV protection (Jito relay), and advanced fields (custom RPC, tip) on
 * the token-detail Buy/Sell form. State is persisted via `useTradeSettings`
 * (localStorage), and the gear button shows a tiny dot badge whenever the
 * effective settings differ from defaults.
 *
 * The form's one-line subtitle ("Slip 1% · Tip 0.001") is rendered by
 * `<TradeSettingsSubtitle />` below so it can live just above the CTA.
 */

const SLIPPAGE_PRESETS_BPS = [50, 100, 300];

const PRIORITY_PRESETS: { key: Exclude<PriorityFeePreset, "custom">; labelKey: string }[] = [
  { key: "low", labelKey: "extend.trade.settings.priority_low" },
  { key: "normal", labelKey: "extend.trade.settings.priority_normal" },
  { key: "high", labelKey: "extend.trade.settings.priority_high" },
];

const LAMPORTS_PER_SOL = 1_000_000_000;

function lamportsToSol(lamports?: number): number | undefined {
  if (lamports === undefined) return undefined;
  return lamports / LAMPORTS_PER_SOL;
}

function solToLamports(sol?: number): number | undefined {
  if (sol === undefined || Number.isNaN(sol)) return undefined;
  return Math.round(sol * LAMPORTS_PER_SOL);
}

export interface SlippageSettingsPopoverProps {
  className?: string;
  /** Optional label shown next to the gear icon (e.g. "Settings"). */
  showLabel?: boolean;
}

export function SlippageSettingsPopover({
  className,
  showLabel = false,
}: SlippageSettingsPopoverProps) {
  const { t } = useTranslation();
  const { settings, update, reset, isDefault } = useTradeSettings();
  const [isOpen, setIsOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const slippagePercent = settings.slippageBps / 100;

  return (
    <Popover
      placement="bottom-end"
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      shouldCloseOnInteractOutside={() => true}
      triggerScaleOnOpen={false}
      offset={8}
    >
      <PopoverTrigger>
        <Button
          isIconOnly={!showLabel}
          aria-label={t("extend.trade.settings.title")}
          className={clsx(
            "relative flex h-7 min-h-7 min-w-7 items-center justify-center gap-1 rounded-md bg-transparent px-2 hover:bg-content2",
            isOpen ? "text-foreground" : "text-neutral",
            className,
          )}
          disableRipple
        >
          <SettingsIcon width={16} height={16} />
          {showLabel && (
            <span className="text-xs">{t("extend.trade.settings.title")}</span>
          )}
          {!isDefault && (
            <span
              aria-hidden
              className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-primary"
            />
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="z-50 w-[300px] rounded-lg bg-content1 p-4 shadow-lg">
        <div className="flex w-full flex-col gap-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">
              {t("extend.trade.settings.title")}
            </span>
            <button
              type="button"
              onClick={reset}
              className="text-xs text-neutral hover:text-foreground"
            >
              {t("extend.trade.settings.reset")}
            </button>
          </div>

          {/* Slippage */}
          <Section
            icon={<SlippageIcon width={14} height={14} className="text-neutral" />}
            title={t("extend.trade.settings.slippage")}
          >
            <div className="flex items-center gap-1.5">
              {SLIPPAGE_PRESETS_BPS.map((bps) => {
                const active = settings.slippageBps === bps;
                return (
                  <Button
                    key={bps}
                    size="sm"
                    disableRipple
                    onPress={() => update({ slippageBps: bps })}
                    className={clsx(
                      "h-7 min-h-0 min-w-0 flex-1 rounded-md px-2 text-xs",
                      active
                        ? "bg-primary/15 text-primary"
                        : "bg-content2 text-neutral hover:bg-content3",
                    )}
                  >
                    {bps / 100}%
                  </Button>
                );
              })}
              <div className="w-[88px]">
                <NumberInput
                  value={slippagePercent}
                  onChange={(value) => {
                    if (typeof value !== "number" || Number.isNaN(value)) return;
                    update({ slippageBps: Math.round(value * 100) });
                  }}
                  minValue={0}
                  maxValue={100}
                  step={0.1}
                  hideStepper
                  placeholder={t("extend.trade.settings.custom_amount")}
                  endContent={<span className="text-xs text-neutral">%</span>}
                  classNames={{
                    inputWrapper:
                      "h-7 min-h-0 bg-content2 data-[hover=true]:bg-content3 group-data-[focus=true]:bg-content3 py-0",
                    input: "text-xs sm:text-right",
                  }}
                  aria-label={t("extend.trade.settings.slippage")}
                />
              </div>
            </div>
          </Section>

          {/* Priority Fee */}
          <Section
            icon={<ZapFastIcon width={14} height={14} className="text-neutral" />}
            title={t("extend.trade.settings.priority_fee")}
          >
            <div className="flex items-center gap-1.5">
              {PRIORITY_PRESETS.map(({ key, labelKey }) => {
                const active = settings.priorityFee === key;
                return (
                  <Button
                    key={key}
                    size="sm"
                    disableRipple
                    onPress={() =>
                      update({ priorityFee: key, priorityFeeLamports: undefined })
                    }
                    className={clsx(
                      "h-7 min-h-0 min-w-0 flex-1 rounded-md px-2 text-xs",
                      active
                        ? "bg-primary/15 text-primary"
                        : "bg-content2 text-neutral hover:bg-content3",
                    )}
                  >
                    {t(labelKey)}
                  </Button>
                );
              })}
              <div className="w-[88px]">
                <NumberInput
                  value={lamportsToSol(settings.priorityFeeLamports)}
                  onChange={(value) => {
                    if (typeof value !== "number") return;
                    if (Number.isNaN(value)) {
                      update({ priorityFee: "normal", priorityFeeLamports: undefined });
                    } else {
                      update({
                        priorityFee: "custom",
                        priorityFeeLamports: solToLamports(value),
                      });
                    }
                  }}
                  minValue={0}
                  step={0.0001}
                  hideStepper
                  placeholder={t("extend.trade.settings.custom_amount")}
                  endContent={<span className="text-xs text-neutral">SOL</span>}
                  classNames={{
                    inputWrapper:
                      "h-7 min-h-0 bg-content2 data-[hover=true]:bg-content3 group-data-[focus=true]:bg-content3 py-0",
                    input: "text-xs sm:text-right",
                  }}
                  aria-label={t("extend.trade.settings.priority_fee")}
                />
              </div>
            </div>
          </Section>

          {/* MEV toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <ShieldPlusIcon width={14} height={14} className="text-neutral" />
              <div className="flex flex-col">
                <span className="text-xs text-foreground">
                  {t("extend.trade.settings.mev_protection")}
                </span>
                <span className="text-[10px] leading-tight text-neutral">
                  {t("extend.trade.settings.mev_protection_explained")}
                </span>
              </div>
            </div>
            <Switch
              size="sm"
              isSelected={settings.mevEnabled}
              onValueChange={(v) => update({ mevEnabled: v })}
              aria-label={t("extend.trade.settings.mev_protection")}
            />
          </div>

          {/* Advanced collapse */}
          <button
            type="button"
            onClick={() => setAdvancedOpen((v) => !v)}
            className="flex items-center justify-between text-xs text-neutral hover:text-foreground"
          >
            <span>{t("extend.trade.settings.advanced")}</span>
            {advancedOpen ? (
              <ChevronUpIcon width={14} height={14} />
            ) : (
              <ChevronDownIcon width={14} height={14} />
            )}
          </button>

          {advancedOpen && (
            <div className="flex flex-col gap-3">
              <Section title={t("extend.trade.settings.custom_rpc")}>
                <Input
                  value={settings.rpcUrl ?? ""}
                  onValueChange={(v) => update({ rpcUrl: v || undefined })}
                  placeholder={t("extend.trade.settings.custom_rpc_placeholder")}
                  classNames={{
                    inputWrapper:
                      "h-7 min-h-0 bg-content2 data-[hover=true]:bg-content3 group-data-[focus=true]:bg-content3 py-0",
                    input: "text-xs",
                  }}
                  aria-label={t("extend.trade.settings.custom_rpc")}
                />
              </Section>
              <Section title={t("extend.trade.settings.tip_fee")}>
                <NumberInput
                  value={lamportsToSol(settings.tipLamports)}
                  onChange={(value) => {
                    if (typeof value !== "number") return;
                    update({
                      tipLamports: Number.isNaN(value) ? undefined : solToLamports(value),
                    });
                  }}
                  minValue={0}
                  step={0.0001}
                  hideStepper
                  placeholder={t("extend.trade.settings.custom_amount")}
                  endContent={<span className="text-xs text-neutral">SOL</span>}
                  classNames={{
                    inputWrapper:
                      "h-7 min-h-0 bg-content2 data-[hover=true]:bg-content3 group-data-[focus=true]:bg-content3 py-0",
                    input: "text-xs",
                  }}
                  aria-label={t("extend.trade.settings.tip_fee")}
                />
              </Section>
            </div>
          )}

          {/* Save / footer hint */}
          <div className="text-[10px] text-neutral">
            {t("extend.trade.settings.saved")}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function Section({
  icon,
  title,
  children,
}: {
  icon?: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-1 text-xs text-neutral">
        {icon}
        <span>{title}</span>
      </div>
      {children}
    </div>
  );
}

/**
 * One-line summary ("Slip 1% · Tip 0.001") to render above the CTA whenever
 * the user has overridden defaults. Returns `null` if defaults are active.
 */
export function TradeSettingsSubtitle({ className }: { className?: string }) {
  const { t } = useTranslation();
  const { settings, isDefault } = useTradeSettings();
  if (isDefault) return null;

  const parts: string[] = [];
  parts.push(
    `${t("extend.trade.settings.slip_short")} ${settings.slippageBps / 100}%`,
  );

  const priorityLamports =
    settings.priorityFee === "custom"
      ? settings.priorityFeeLamports
      : PRIORITY_FEE_LAMPORTS[settings.priorityFee as Exclude<PriorityFeePreset, "custom">];
  if (priorityLamports !== undefined) {
    parts.push(
      `${t("extend.trade.settings.fee_short")} ${(priorityLamports / LAMPORTS_PER_SOL).toFixed(4).replace(/\.?0+$/, "")}`,
    );
  }
  if (settings.tipLamports !== undefined) {
    parts.push(
      `${t("extend.trade.settings.tip_short")} ${(settings.tipLamports / LAMPORTS_PER_SOL).toFixed(4).replace(/\.?0+$/, "")}`,
    );
  }
  if (!settings.mevEnabled) {
    parts.push(t("extend.trade.settings.mev_off_abbr"));
  }

  return (
    <div className={clsx("text-[10px] text-neutral", className)}>
      {parts.join(" · ")}
    </div>
  );
}

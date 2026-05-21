"use client";

/**
 * AppLayout for the (new) route group.
 *
 * Provider nesting follows the storybook decorator order
 * (apps/storybook/.storybook/preview.tsx):
 *
 *   QueryClientProvider          (withQueryClient)
 *   └─ WalletConnector           (withWalletConnector)
 *       └─ LocaleProvider        (withI18n)
 *           └─ ServiceProviders  (withDex / withMediaTrack / withChannels / withPredict / withPortfolio)
 *               └─ PageShell     (withPage + withToast + withModals)
 */

import {
  PropsWithChildren,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { ChainStreamClient } from "@chainstream-io/sdk";
import { Chain } from "@liberfi.io/types";
import { Client } from "@liberfi.io/client";
import { DexClientProvider as APIClientProvider } from "@liberfi.io/react";
import { DexClientProvider } from "@liberfi/react-dex";
import {
  LocaleCode,
  LocaleProvider,
  useTranslation,
  useLocale,
  useChangeLocale,
  useLocaleContext,
} from "@liberfi.io/i18n";
import {
  useAuth,
  useConnectedWallet,
  useSwitchEvmWalletsToChain,
  useWallets,
  type EvmWalletAdapter,
} from "@liberfi.io/wallet-connector";
import { useCurrentChain, useSelectChain } from "@liberfi.io/ui-chain-select";
import { MediaTrackClient } from "@liberfi.io/ui-media-track/client";
import { MediaTrackProvider } from "@liberfi.io/ui-media-track";
import { ChannelsClient } from "@liberfi.io/ui-channels/client";
import { ChannelsProvider } from "@liberfi.io/ui-channels";
import {
  PerpetualsProvider,
  HyperliquidPerpetualsClient,
  LiberFiPerpDepositClient,
} from "@liberfi.io/ui-perpetuals";
import { PredictClient, PredictProvider, PolymarketProvider } from "@liberfi.io/react-predict";
import type { PredictEvent } from "@liberfi.io/react-predict";
import {
  SearchEventsButton,
  PredictSearchModal,
  PREDICT_SEARCH_MODAL_ID,
  PredictWalletProvider,
} from "@liberfi.io/ui-predict";
import { predictEventHref } from "./page/predict-source";
import { PortfolioClient } from "@liberfi.io/ui-portfolio/client";

const NoPrefetchLink: LinkComponentType = (props) => <Link prefetch={false} {...props} />;
import { PortfolioClientProvider, PortfolioProvider } from "@liberfi.io/ui-portfolio";
import {
  StyledToaster,
  toast,
  BinanceIcon,
  CoinsIcon,
  EthereumIcon,
  HomeIcon,
  LogoIcon,
  MiniLogoIcon,
  RocketIcon,
  SearchIcon,
  SignInIcon,
  SolanaIcon,
  // SignalIcon,
  TradeIcon,
  TranslateIcon,
  TokenIcon,
  WalletIcon,
  cn,
  useScreen,
} from "@liberfi.io/ui";
import type { LinkComponentType } from "@liberfi.io/ui";
import {
  Scaffold,
  ScaffoldHeader,
  ScaffoldFooter,
  Logo,
  type NavItem,
  DraggablePanelProvider,
} from "@liberfi.io/ui-scaffold";
import {
  SearchTokensButton,
  SearchModal,
  SEARCH_MODAL_ID,
  type SearchModalParams,
  type SearchModalResult,
} from "@liberfi.io/ui-tokens";
import { capitalize, chainDisplayName, chainSlug, truncateAddress } from "@liberfi.io/utils";
import type { PredefinedToken } from "@liberfi.io/utils";
import {
  useDexTokenProvider,
  TranslationProvider,
  AppSdkProvider,
  queryClientSubject,
  dexClientSubject,
} from "@liberfi/ui-base";
import { useDexClient } from "@liberfi/react-dex";
import { DexDataProvider } from "@liberfi/ui-dex";
import { useCreateOnrampWidgetUrlMutation } from "@liberfi/react-backend";
import { queryClient } from "../libs/queryClient";
import { AuthProviders } from "./AuthProviders";
import { useTranslationAdapter } from "../hooks/useTranslationAdapter";
import { browserAppSdk } from "../libs/browser/BrowserAppSdk";
import en from "@liberfi/locales/locales/en/translation.json";
import zh from "@liberfi/locales/locales/zh/translation.json";
import en2 from "@liberfi.io/i18n/locales/en.json";
import zh2 from "@liberfi.io/i18n/locales/zh.json";
import { PresetFormModal } from "@liberfi.io/ui-trade";
import { useAsyncModal } from "@liberfi.io/ui-scaffold";
import { useAccountInfo } from "@liberfi.io/ui-portfolio";
import { LaunchPadModal, LAUNCHPAD_MODAL_ID } from "./modals/LaunchPadModal";
import {
  DEPOSIT_HL_USDC_MODAL_ID,
  DepositHyperliquidUsdcModal,
} from "./modals/DepositHyperliquidUsdcModal";
import { ReceiveModal, RECEIVE_MODAL_ID } from "./modals/ReceiveModal";
import { WithdrawModal, WITHDRAW_MODAL_ID } from "./modals/WithdrawModal";
import { useHyperliquidBalances } from "../hooks/useHyperliquidBalances";
import { HyperliquidAccountStateSync } from "./HyperliquidAccountStateSync";
import { HyperliquidUsdcIcon } from "./icons/HyperliquidUsdcIcon";
import { CashInOutlinedIcon } from "./icons/CashInOutlinedIcon";
import { ReceiveOutlinedIcon } from "./icons/ReceiveOutlinedIcon";
import { SendOutlinedIcon } from "./icons/SendOutlinedIcon";
// TODO: Re-enable when the Convert (闪兑) flow is ready.
// import { ConvertOutlinedIcon } from "./icons/ConvertOutlinedIcon";
import { AppBottomToolbar } from "./AppBottomToolbar";
import { BottomTweets } from "./BottomTweets";
import { BottomAICopilot } from "./BottomAICopilot";
import { PredictDepositButton } from "./PredictDepositButton";
import { PredictAccountButton } from "./PredictAccountButton";
import { PredictBalanceIndicator } from "./PredictBalanceIndicator";
import { FundWalletModal } from "./FundWalletModal";

const LegacyModals = [
  lazy(() => import("@liberfi/ui-dex/components/modals/WebviewModal")),
  lazy(() => import("@liberfi/ui-dex/components/modals/ReceiveModal")),
  lazy(() => import("@liberfi/ui-dex/components/modals/AssetSelectModal")),
  lazy(() => import("@liberfi/ui-dex/components/modals/TokenSelectModal")),
  lazy(() => import("@liberfi/ui-dex/components/modals/SwapModal")),
  lazy(() => import("@liberfi/ui-dex/components/modals/TransferModal")),
];

const baseUrl = typeof window !== "undefined" ? window.location.origin : "";

const navItemsConfig: Omit<NavItem, "label">[] = [
  { key: "discover", href: "/", icon: <HomeIcon width={20} height={20} /> },
  { key: "perpetuals", href: "/perpetuals", icon: <TradeIcon width={20} height={20} /> },
  { key: "predict", href: "/predict", icon: <CoinsIcon width={20} height={20} /> },
  // { key: "channels", href: "/channels", icon: <SignalIcon width={20} height={20} /> },
  { key: "portfolio", href: "/portfolio", icon: <WalletIcon width={20} height={20} /> },
];

// ---------------------------------------------------------------------------
// Root
// ---------------------------------------------------------------------------

export function NewAppLayout({ children, locale }: PropsWithChildren<{ locale: LocaleCode }>) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProviders>
        <LocaleProvider
          locale={locale}
          supportedLanguages={["en", "zh"]}
          resources={{
            en: { ...en, ...en2 },
            zh: { ...zh, ...zh2 },
          }}
        >
          <ServiceProviders>
            <LegacyBridge>
              <PageShell>{children}</PageShell>
              <LaunchPadModal />
              <DepositHyperliquidUsdcModal />
              <ReceiveModal />
              <WithdrawModal />
              <StyledToaster />
              <SearchModal />
              <PredictSearchModal />
              <PresetFormModal />
              <Suspense>
                {LegacyModals.map((Modal, i) => (
                  <Modal key={i} />
                ))}
              </Suspense>
            </LegacyBridge>
          </ServiceProviders>
        </LocaleProvider>
      </AuthProviders>
    </QueryClientProvider>
  );
}

// ---------------------------------------------------------------------------
// Service providers (withDex + withMediaTrack + withChannels + withPredict + withPortfolio)
// ---------------------------------------------------------------------------

function ServiceProviders({ children }: PropsWithChildren) {
  const loader = useMemo(
    () => ({
      async set(token: string, expiresAt: Date) {
        Cookies.set("dex-token", token, {
          expires: expiresAt,
          secure: true,
          sameSite: "strict" as const,
        });
      },
      async get() {
        return Cookies.get("dex-token") ?? null;
      },
    }),
    [],
  );

  const dexTokenProvider = useDexTokenProvider(loader);

  const dexClient = useMemo(
    () =>
      new ChainStreamClient(dexTokenProvider, {
        serverUrl: baseUrl + process.env.NEXT_PUBLIC_DEX_AGGREGATOR_URL,
      }),
    [dexTokenProvider],
  );

  const apiClient = useMemo(
    () =>
      new Client(dexTokenProvider, {
        serverUrl: baseUrl + process.env.NEXT_PUBLIC_DEX_AGGREGATOR_URL,
        nativeBalanceApiUrl: "/api/balance",
      }),
    [dexTokenProvider],
  );

  const mediaTrackClient = useMemo(
    () =>
      new MediaTrackClient({
        endpoint: baseUrl + process.env.NEXT_PUBLIC_MEDIA_TRACK_URL,
        streamEndpoint: process.env.NEXT_PUBLIC_MEDIA_TRACK_STREAM_URL,
        accessToken: dexTokenProvider,
      }),
    [dexTokenProvider],
  );

  const { user } = useAuth();

  const channelsTokenProvider = useMemo(
    () => ({
      getToken: async () => Promise.resolve(user?.accessToken ?? null),
    }),
    [user],
  );

  const channelsClient = useMemo(
    () =>
      new ChannelsClient({
        endpoint: baseUrl + process.env.NEXT_PUBLIC_CHANNELS_URL,
        accessToken: channelsTokenProvider ?? { getToken: async () => Promise.resolve(null) },
      }),
    [channelsTokenProvider],
  );

  const predictClient = useMemo(
    () => new PredictClient(baseUrl + process.env.NEXT_PUBLIC_PREDICT_URL),
    [],
  );

  // TODO: re-enable when prediction WS backend is ready
  const predictWsClient = null;
  // const predictWsClient = useMemo(() => {
  //   const wsUrl = process.env.NEXT_PUBLIC_PREDICT_WS_URL;
  //   if (!wsUrl) return null;
  //   return createPredictWsClient({ wsUrl, autoConnect: false, autoReconnect: true });
  // }, []);

  const portfolioClient = useMemo(
    () => new PortfolioClient(baseUrl + process.env.NEXT_PUBLIC_DEX_AGGREGATOR_URL),
    [],
  );

  const perpetualsClient = useMemo(
    () => new HyperliquidPerpetualsClient({ environment: "mainnet" }),
    [],
  );

  // Solana → Hyperliquid deposit client (perpetuals-server REST API).
  // Only constructed when a backend URL is configured. The widget shows
  // an inline "not configured" hint when this is undefined.
  const perpDepositClient = useMemo(() => {
    const apiPath = process.env.NEXT_PUBLIC_PERPETUALS_API_PATH;
    if (!apiPath) return undefined;
    return new LiberFiPerpDepositClient({ baseUrl: baseUrl + apiPath });
  }, []);

  const { chain } = useCurrentChain();
  const wallet = useConnectedWallet(chain);

  return (
    <DexClientProvider client={dexClient}>
      <APIClientProvider client={apiClient} subscribeClient={apiClient}>
        <MediaTrackProvider client={mediaTrackClient}>
          <ChannelsProvider client={channelsClient}>
            <PredictProvider client={predictClient} wsClient={predictWsClient}>
              <PolymarketProvider>
              <PortfolioClientProvider client={portfolioClient}>
                <PortfolioProvider chain={chain} address={wallet?.address ?? ""}>
                  <PerpetualsProvider
                    client={perpetualsClient}
                    depositClient={perpDepositClient}
                  >
                    {/* Drives the Hyperliquid `webData2` subscription for the
                    whole app — replaces the 10s `clearinghouseState` /
                    `spotClearinghouseState` poll with a single push channel
                    that updates `usePositionsQuery`, `useOrdersQuery`, and
                    `useHyperliquidBalances` in real time. */}
                    <HyperliquidAccountStateSync />
                    {children}
                  </PerpetualsProvider>
                </PortfolioProvider>
              </PortfolioClientProvider>
              </PolymarketProvider>
            </PredictProvider>
          </ChannelsProvider>
        </MediaTrackProvider>
      </APIClientProvider>
    </DexClientProvider>
  );
}

// ---------------------------------------------------------------------------
// Legacy bridge (provides TranslationProvider + AppSdkProvider + DexDataProvider
// so that @liberfi/ui-dex components work inside the new layout)
// ---------------------------------------------------------------------------

function LegacyBridge({ children }: PropsWithChildren) {
  const translation = useTranslationAdapter();

  const qc = useQueryClient();
  useEffect(() => {
    queryClientSubject.next(qc);
  }, [qc]);

  const dc = useDexClient();
  useEffect(() => {
    dexClientSubject.next(dc);
  }, [dc]);

  // Delay children mount until subjects are synced (mirrors UIKitProvider's ready gate)
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setTimeout(() => setReady(true));
  }, []);

  return (
    <TranslationProvider translation={translation}>
      <AppSdkProvider appSdk={browserAppSdk}>
        {ready ? <DexDataProvider>{children}</DexDataProvider> : null}
      </AppSdkProvider>
    </TranslationProvider>
  );
}

// ---------------------------------------------------------------------------
// Page shell (withPage — Scaffold with header / footer)
// ---------------------------------------------------------------------------

function PageShell({ children }: PropsWithChildren) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const router = useRouter();

  const navItems: NavItem[] = useMemo(
    () =>
      navItemsConfig.map((item) => ({
        ...item,
        label: t(`extend.nav.${item.key}`) as string,
      })),
    [t],
  );

  const onNavigate = useCallback(
    (href: string) => {
      router.push(href);
    },
    [router],
  );

  const { chain } = useCurrentChain();
  const switchChain = useSwitchEvmWalletsToChain();
  const { status: authStatus } = useAuth();

  const isPredictPage = pathname.startsWith("/predict");
  // The Hyperliquid balance trigger only makes sense inside the perpetuals
  // experience. Hiding it elsewhere keeps the header from advertising a
  // venue the user isn't currently interacting with.
  const isPerpetualsPage = pathname.startsWith("/perpetuals");
  const isAuthenticated = authStatus === "authenticated";

  const { onOpen: openSearchModal } = useAsyncModal<
    SearchModalParams,
    SearchModalResult
  >(SEARCH_MODAL_ID);

  const { onOpen: openPredictSearch, onClose: closePredictSearch } =
    useAsyncModal(PREDICT_SEARCH_MODAL_ID);

  const handlePredictHover = useCallback(
    (event: PredictEvent) => {
      router.prefetch(predictEventHref(event));
    },
    [router],
  );

  const searchModalParams = useMemo(
    () => ({
      getEventHref: (event: PredictEvent) => predictEventHref(event),
      LinkComponent: NoPrefetchLink,
      onHover: handlePredictHover,
    }),
    [handlePredictHover],
  );

  const handleOpenSearch = useCallback(async () => {
    if (isPredictPage) {
      openPredictSearch({ params: searchModalParams });
    } else {
      const result = await openSearchModal({ params: { chains: [chain] } });
      if (result) {
        const slug = chainSlug(result.chain);
        if (slug) {
          router.push(`/tokens/${slug}/${result.address}`);
        }
      }
    }
  }, [isPredictPage, openPredictSearch, searchModalParams, openSearchModal, chain, router]);

  const handleSelectPredictEvent = useCallback(
    (event: PredictEvent) => {
      router.push(predictEventHref(event));
      closePredictSearch();
    },
    [router, closePredictSearch],
  );

  return (
    <PredictWalletProvider enabled={isPredictPage}>
      {/* FundWalletModal must live INSIDE PredictWalletProvider because it
          calls usePredictWallet() during render. Rendering it as a sibling of
          PageShell (outside the provider) would crash with "usePredictWallet
          must be used within a PredictWalletProvider" the moment the user
          opens the deposit dialog. */}
      <FundWalletModal />
      <Scaffold
        pathname={pathname}
        onNavigate={onNavigate}
        headerVisible={["desktop", "tablet", "mobile"]}
        footerVisible={["mobile"]}
        toolbar={<AppBottomToolbar />}
        toolbarVisible={["desktop"]}
        header={
          <ScaffoldHeader className="!bg-[#0a0a0b] !border-none">
            <div
              className="w-full h-full px-6 max-lg:px-4 max-sm:px-3 flex items-center gap-6 max-lg:gap-4 max-sm:gap-2"
              style={{ borderBottom: "1px solid rgba(39,39,42,0.6)" }}
            >
              {/* Left: Logo + desktop nav tabs */}
              <div className="shrink-0 flex items-center gap-1">
                <Logo icon={<LogoIcon />} miniIcon={<MiniLogoIcon />} />
                <div className="hidden sm:flex items-center gap-1 ml-2">
                  {navItems.map((item) => {
                    const active =
                      item.href === "/"
                        ? !navItemsConfig.some(
                            (other) =>
                              other.href !== "/" &&
                              pathname.startsWith(other.href),
                          )
                        : pathname.startsWith(item.href);
                    return (
                      <NavTab
                        key={item.key}
                        item={item}
                        active={active}
                        onNavigate={onNavigate}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Center: Search bar — desktop only */}
              <div className="hidden lg:flex flex-1 min-w-0 justify-center">
                {isPredictPage ? (
                  <SearchEventsButton
                    displayMode="desktop"
                    onSelectEvent={handleSelectPredictEvent}
                    modalParams={searchModalParams}
                    className="!w-56 !min-w-0 !rounded-full !bg-zinc-900/60 !border-[1px] !border-zinc-800 hover:!border-zinc-700 !h-[32px] !min-h-0 !transition-none [&_kbd]:!rounded-full [&_kbd]:!bg-zinc-800/60 [&_kbd]:!border-zinc-700/50 [&_kbd]:!text-zinc-500 [&_kbd]:!font-mono [&_kbd]:!text-[10px]"
                  />
                ) : (
                  <SearchTokensButton
                    chains={[chain]}
                    onSelectToken={(token) => {
                      const slug = chainSlug(token.chain);
                      if (slug) {
                        router.push(`/tokens/${slug}/${token.address}`);
                      }
                    }}
                    className="!w-56 !min-w-0 !rounded-full !bg-zinc-900/60 !border-[1px] !border-zinc-800 hover:!border-zinc-700 !h-[32px] !min-h-0 !transition-none [&_kbd]:!rounded-full [&_kbd]:!bg-zinc-800/60 [&_kbd]:!border-zinc-700/50 [&_kbd]:!text-zinc-500 [&_kbd]:!font-mono [&_kbd]:!text-[10px]"
                  />
                )}
              </div>

              {/* Right: search icon (tablet/mobile) + chain select + launchpad + language + account */}
              <div className="shrink-0 ml-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleOpenSearch}
                  aria-label="Search"
                  className="lg:hidden flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium transition-colors border bg-zinc-800/60 text-zinc-300 border-zinc-700/50 hover:bg-zinc-800 hover:text-white cursor-pointer focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  <SearchIcon width={14} height={14} />
                </button>

                {!isPredictPage && (
                  <ChainSelectDropdown
                    className="max-sm:hidden"
                    candidates={[Chain.SOLANA, Chain.ETHEREUM, Chain.BINANCE]}
                    onSwitchChain={switchChain}
                    onSuccess={(c) =>
                      toast.success(
                        t("common.chainSwitched", {
                          chain: capitalize(chainSlug(c) ?? "") ?? "",
                        }),
                      )
                    }
                    onError={(e) =>
                      toast.error(
                        e instanceof Error
                          ? e.message
                          : t("common.chainSwitchFailed"),
                      )
                    }
                  />
                )}

                {!isPredictPage && <LaunchPadButton />}

                {isPredictPage && isAuthenticated && <PredictBalanceIndicator />}
                {isPredictPage && isAuthenticated && <PredictDepositButton />}

                <div className="hidden sm:block">
                  <LanguageButton />
                </div>

                {isPredictPage ? (
                  <PredictAccountButton />
                ) : (
                  <>
                    {isPerpetualsPage && <HyperliquidBalanceButton />}
                    <DexAccountButton />
                  </>
                )}
              </div>
            </div>
          </ScaffoldHeader>
        }
        footer={<ScaffoldFooter navItems={navItems} />}
      >
        <DraggablePanelProvider
          contents={[
            {
              id: "mediaTrack",
              title: t("extend.toolbar.media_track_tooltip"),
              children: <BottomTweets />,
              modalMaxWidth: 440,
              modalMinWidth: 320,
              panelMinWidth: 320,
              panelMaxWidth: 440,
            },
            {
              id: "aiCopilot",
              title: t("extend.toolbar.ai_copilot"),
              children: <BottomAICopilot />,
              modalMaxWidth: 440,
              modalMinWidth: 320,
              panelMinWidth: 320,
              panelMaxWidth: 440,
            },
          ]}
        >
          {children}
          <MobileAIAgentLauncher />
        </DraggablePanelProvider>
      </Scaffold>
    </PredictWalletProvider>
  );
}

// ---------------------------------------------------------------------------
// NavTab — uses Next.js Link for automatic prefetch
// ---------------------------------------------------------------------------

function NavTab({
  item,
  active,
}: {
  item: NavItem;
  active: boolean;
  onNavigate: (href: string) => void;
}) {
  return (
    <Link
      href={item.href}
      prefetch
      data-active={active}
      className={cn(
        "px-3 py-1.5 text-sm font-medium rounded-[10px] transition-colors cursor-pointer whitespace-nowrap focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        active
          ? "text-[#c7ff2e]"
          : "text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/40",
      )}
      aria-label={item.label}
      aria-current={active ? "page" : undefined}
    >
      {item.label}
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Header action buttons — all 32px tall, rounded-full
// ---------------------------------------------------------------------------

const TRIGGER_CLASS =
  "flex items-center justify-center h-8 rounded-full text-sm font-medium transition-colors border bg-zinc-800/60 border-zinc-700/50 hover:bg-zinc-800 cursor-pointer focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

const DROPDOWN_STYLE: React.CSSProperties = {
  borderRadius: 14,
  border: "1px solid rgba(39,39,42,1)",
  background: "rgba(24,24,27,1)",
  boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)",
};

function LaunchPadButton() {
  const { t } = useTranslation();
  const { onOpen } = useAsyncModal(LAUNCHPAD_MODAL_ID);

  return (
    <button
      type="button"
      onClick={() => onOpen()}
      aria-label={t("extend.header.launchpad")}
      className={cn(TRIGGER_CLASS, "w-8 text-bullish")}
    >
      <RocketIcon width={14} height={14} />
    </button>
  );
}

function LanguageButton() {
  const { t } = useTranslation();
  const locale = useLocale();
  const changeLocale = useChangeLocale();
  const { languages } = useLocaleContext();
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen]);

  const handleSelect = useCallback(
    (code: LocaleCode) => {
      changeLocale(code);
      setIsOpen(false);
    },
    [changeLocale],
  );

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={t("extend.header.language")}
        className={cn(TRIGGER_CLASS, "w-8 text-zinc-300 hover:text-white")}
      >
        <TranslateIcon width={14} height={14} />
      </button>

      {isOpen && (
        <div
          className="absolute right-0 mt-2 w-36 z-50 overflow-hidden"
          style={DROPDOWN_STYLE}
        >
          <div className="p-1">
            {languages.map((lang) => {
              const selected = lang.localCode === locale;
              return (
                <button
                  key={lang.localCode}
                  type="button"
                  onClick={() =>
                    handleSelect(lang.localCode as LocaleCode)
                  }
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 rounded-[10px] text-sm transition-all cursor-pointer",
                    selected
                      ? "bg-[#c7ff2e]/[0.08] text-[#c7ff2e]"
                      : "text-zinc-400 hover:text-white hover:bg-[rgba(39,39,42,0.5)]",
                  )}
                >
                  {lang.displayName}
                  {selected && (
                    <svg
                      viewBox="0 0 24 24"
                      width={16}
                      height={16}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="flex-shrink-0"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ChainSelectDropdown — prediction-style custom dropdown for chain switching
// Uses useSelectChain to update both wallet chain and Jotai atoms.
// ---------------------------------------------------------------------------

function ChainSelectDropdown({
  className,
  candidates,
  onSwitchChain,
  onSuccess,
  onError,
}: {
  className?: string;
  candidates: Chain[];
  onSwitchChain?: (chain: Chain) => Promise<void>;
  onSuccess?: (chain: Chain) => void;
  onError?: (error: unknown) => void;
}) {
  const { chain } = useCurrentChain();
  const { selectChain, isSwitching } = useSelectChain({
    onSwitchChain,
    onSuccess,
    onError,
  });
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen]);

  const handleSelect = useCallback(
    async (c: Chain) => {
      if (c === chain) {
        setIsOpen(false);
        return;
      }
      await selectChain(c);
      setIsOpen(false);
    },
    [chain, selectChain],
  );

  return (
    <div className={cn("relative", className)} ref={ref}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={isSwitching}
        className={cn(
          TRIGGER_CLASS,
          "gap-1.5 px-2.5 text-zinc-300 hover:text-white",
        )}
      >
        <ChainIcon chain={chain} size={16} />
        <span className="text-xs font-medium">
          {chainDisplayName(chain)}
        </span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="10"
          height="10"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            "text-zinc-500 transition-transform duration-200",
            isOpen && "rotate-180",
          )}
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {isOpen && (
        <div
          className="absolute right-0 mt-2 w-44 z-50 overflow-hidden"
          style={DROPDOWN_STYLE}
        >
          <div className="p-1">
            {candidates.map((c) => {
              const selected = c === chain;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => handleSelect(c)}
                  className={cn(
                    "w-full flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-sm transition-all cursor-pointer",
                    selected
                      ? "bg-[#c7ff2e]/[0.08] text-[#c7ff2e]"
                      : "text-zinc-400 hover:text-white hover:bg-[rgba(39,39,42,0.5)]",
                  )}
                >
                  <ChainIcon chain={c} size={18} />
                  <span className="flex-1 text-left">
                    {chainDisplayName(c)}
                  </span>
                  {selected && (
                    <svg
                      viewBox="0 0 24 24"
                      width={16}
                      height={16}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="flex-shrink-0"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function ChainIcon({ chain, size }: { chain: Chain; size: number }) {
  if (chain === Chain.SOLANA) return <SolanaIcon width={size} height={size} />;
  if (chain === Chain.ETHEREUM) return <EthereumIcon width={size} height={size} />;
  if (chain === Chain.BINANCE) return <BinanceIcon width={size} height={size} />;
  return <div style={{ width: size, height: size }} className="rounded-full bg-zinc-700" />;
}

// ---------------------------------------------------------------------------
// DexAccountButton — wallet balance trigger + popover (prediction style)
// ---------------------------------------------------------------------------

function GradientAvatar({
  seed,
  size = 32,
  className,
}: {
  seed?: string;
  size?: number;
  className?: string;
}) {
  const hash = seed
    ? seed.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)
    : 0;
  const c1 = `hsl(${(hash * 37) % 360}, 70%, 60%)`;
  const c2 = `hsl(${(hash * 73) % 360}, 65%, 45%)`;
  const c3 = `hsl(${(hash * 113) % 360}, 75%, 55%)`;

  return (
    <div
      className={cn("rounded-lg shadow-inner flex-shrink-0", className)}
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, ${c1} 0%, ${c2} 50%, ${c3} 100%)`,
      }}
    />
  );
}

function DexAccountButton() {
  const { t } = useTranslation();
  const { isMobile } = useScreen();
  const {
    status,
    signIn,
    signOut,
    balanceNativeFormatted,
    nativeToken,
    chainNamespace,
    walletAddress,
  } = useAccountInfo();

  const [isOpen, setIsOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    if (!walletAddress) return;
    await navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [walletAddress]);

  const handleMouseEnter = useCallback(() => {
    if (isMobile) return;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setIsOpen(true);
  }, [isMobile]);

  const handleMouseLeave = useCallback(() => {
    if (isMobile) return;
    closeTimer.current = setTimeout(() => setIsOpen(false), 150);
  }, [isMobile]);

  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  const handleSignOut = useCallback(async () => {
    setIsOpen(false);
    await signOut();
  }, [signOut]);

  if (status === "unauthenticated") {
    return (
      <button
        type="button"
        onClick={() => signIn()}
        className="flex items-center gap-1.5 h-8 px-3 bg-[#c7ff2e]/10 hover:bg-[#c7ff2e]/20 border border-[#c7ff2e]/25 hover:border-[#c7ff2e]/40 text-[#c7ff2e] rounded-full text-xs font-semibold transition-colors duration-200 cursor-pointer focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <SignInIcon width={14} height={14} />
        {t("common.signIn")}
      </button>
    );
  }

  if (status === "authenticating" || status === "deauthenticating") {
    return (
      <div className="flex items-center justify-center w-8 h-8">
        <span className="inline-block w-4 h-4 border-[2px] border-zinc-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div
      className="relative"
      ref={ref}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(TRIGGER_CLASS, "gap-1.5 px-2.5 text-zinc-300")}
      >
        {nativeToken && (
          <TokenIcon symbol={nativeToken.symbol} size={16} />
        )}
        <span className="text-xs font-medium text-zinc-100 tabular-nums">
          {balanceNativeFormatted}
          {!isMobile && nativeToken && (
            <span className="text-zinc-500 ml-1">{nativeToken.symbol}</span>
          )}
        </span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            "text-zinc-500 transition-transform duration-200",
            isOpen && "rotate-180",
          )}
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {/* Mobile: bottom sheet */}
      {isMobile && isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          onClick={() => setIsOpen(false)}
        >
          <div className="absolute inset-0 bg-black/60" />
          <div
            className="relative w-full max-w-sm mb-safe animate-in slide-in-from-bottom duration-200"
            style={{
              borderRadius: "14px 14px 0 0",
              border: "1px solid rgba(39,39,42,1)",
              borderBottom: "none",
              background: "rgba(24,24,27,1)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-8 h-1 rounded-full bg-zinc-700" />
            </div>
            <DexAccountMenuContent
              walletAddress={walletAddress}
              chainNamespace={chainNamespace}
              balanceNativeFormatted={balanceNativeFormatted}
              nativeToken={nativeToken}
              copied={copied}
              onCopy={handleCopy}
              onSignOut={handleSignOut}
            />
            <div className="pb-safe" />
          </div>
        </div>
      )}

      {/* Tablet & Desktop: popover */}
      {!isMobile && isOpen && (
        <div
          className="absolute right-0 mt-2 w-72 z-50 overflow-hidden"
          style={DROPDOWN_STYLE}
        >
          <DexAccountMenuContent
            walletAddress={walletAddress}
            chainNamespace={chainNamespace}
            balanceNativeFormatted={balanceNativeFormatted}
            nativeToken={nativeToken}
            copied={copied}
            onCopy={handleCopy}
            onSignOut={handleSignOut}
          />
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// HyperliquidBalanceButton — shows only Hyperliquid USDC balance in trigger
// ---------------------------------------------------------------------------

function HyperliquidBalanceButton() {
  const { isMobile } = useScreen();
  const { status } = useAccountInfo();

  const wallets = useWallets();
  const evmWallet = useMemo(
    () =>
      wallets.find((w) => w.chainNamespace === "EVM") as
        | EvmWalletAdapter
        | undefined,
    [wallets],
  );
  const evmAddress = evmWallet?.address;
  const hlBalances = useHyperliquidBalances(evmAddress);

  const [isOpen, setIsOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    if (!evmAddress) return;
    await navigator.clipboard.writeText(evmAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [evmAddress]);

  const handleMouseEnter = useCallback(() => {
    if (isMobile) return;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setIsOpen(true);
  }, [isMobile]);

  const handleMouseLeave = useCallback(() => {
    if (isMobile) return;
    closeTimer.current = setTimeout(() => setIsOpen(false), 150);
  }, [isMobile]);

  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  const { onOpen: openHlDeposit } = useAsyncModal(DEPOSIT_HL_USDC_MODAL_ID);
  const handleDeposit = useCallback(() => {
    setIsOpen(false);
    void openHlDeposit();
  }, [openHlDeposit]);

  // Only render when authenticated and an EVM wallet is connected
  if (status !== "authenticated" || !evmAddress) return null;

  return (
    <div
      className="relative"
      ref={ref}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(TRIGGER_CLASS, "gap-1.5 px-2.5 text-zinc-300")}
      >
        <HyperliquidUsdcIcon size={16} />
        <span className="text-xs font-medium text-zinc-100 tabular-nums">
          {formatHlUsdc(hlBalances.perpUsdc)}
          {!isMobile && (
            <span className="text-zinc-500 ml-1">USDC</span>
          )}
        </span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            "text-zinc-500 transition-transform duration-200",
            isOpen && "rotate-180",
          )}
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {/* Mobile: bottom sheet */}
      {isMobile && isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          onClick={() => setIsOpen(false)}
        >
          <div className="absolute inset-0 bg-black/60" />
          <div
            className="relative w-full max-w-sm mb-safe animate-in slide-in-from-bottom duration-200"
            style={{
              borderRadius: "14px 14px 0 0",
              border: "1px solid rgba(39,39,42,1)",
              borderBottom: "none",
              background: "rgba(24,24,27,1)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-8 h-1 rounded-full bg-zinc-700" />
            </div>
            <HyperliquidAccountMenuContent
              evmAddress={evmAddress}
              availableMargin={hlBalances.availableMargin}
              accountValue={hlBalances.accountValue}
              copied={copied}
              onCopy={handleCopy}
              onDeposit={handleDeposit}
            />
            <div className="pb-safe" />
          </div>
        </div>
      )}

      {/* Tablet & Desktop: popover */}
      {!isMobile && isOpen && (
        <div
          className="absolute right-0 mt-2 w-72 z-50 overflow-hidden"
          style={DROPDOWN_STYLE}
        >
          <HyperliquidAccountMenuContent
            evmAddress={evmAddress}
            availableMargin={hlBalances.availableMargin}
            accountValue={hlBalances.accountValue}
            copied={copied}
            onCopy={handleCopy}
            onDeposit={handleDeposit}
          />
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// HyperliquidAccountMenuContent — content shown inside the Hyperliquid
// balance dropdown. Intentionally not sharing layout with
// `DexAccountMenuContent`: that one is the per-chain wallet menu (receive
// / withdraw / convert / buy + sign out), while this one is a focused
// Hyperliquid summary with a single Deposit CTA.
// ---------------------------------------------------------------------------

function HyperliquidAccountMenuContent({
  evmAddress,
  availableMargin,
  accountValue,
  copied,
  onCopy,
  onDeposit,
}: {
  evmAddress: string;
  availableMargin: number;
  accountValue: number;
  copied: boolean;
  onCopy: () => void;
  onDeposit: () => void;
}) {
  const { t } = useTranslation();

  return (
    <>
      {/* EVM address + Hyperliquid balance summary */}
      <div className="p-2">
        <div className="w-full flex items-start gap-3 px-3 py-3.5 rounded-[10px] hover:bg-[rgba(39,39,42,0.5)] transition-all">
          {/* Avatar size matches the Dex wallet dropdown for visual
              consistency; top-aligned with the address row to keep a
              clean horizontal baseline regardless of how many balance
              rows are shown. */}
          <GradientAvatar seed={evmAddress} size={44} className="rounded-xl shrink-0" />
          <div className="flex-1 min-w-0">
            {/* Row 1: EVM address (always 0x…) + copy */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-zinc-300 truncate">
                {truncateAddress(evmAddress)}
              </span>
              <button
                type="button"
                className="p-1 rounded hover:bg-zinc-700 text-zinc-500 hover:text-white transition-colors cursor-pointer"
                title="Copy Address"
                onClick={onCopy}
              >
                {copied ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                  </svg>
                )}
              </button>
            </div>
            {/* Row 2: available margin (withdrawable) */}
            <div className="flex items-center justify-between gap-2 text-xs mt-1.5">
              <span className="text-zinc-500">
                {t("perpetuals.placeOrder.availableMargin")}
              </span>
              <span className="text-zinc-300 tabular-nums font-medium">
                {formatHlUsdc(availableMargin)}{" "}
                <span className="text-zinc-500">USDC</span>
              </span>
            </div>
            {/* Row 3: account value (totalEquity) */}
            <div className="flex items-center justify-between gap-2 text-xs mt-1">
              <span className="text-zinc-500">
                {t("perpetuals.placeOrder.perpsAccountValue")}
              </span>
              <span className="text-zinc-300 tabular-nums font-medium">
                {formatHlUsdc(accountValue)}{" "}
                <span className="text-zinc-500">USDC</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Single deposit CTA — replaces the wallet menu's action row +
          sign-out section. Keeps the chrome/colour of a secondary row
          rather than a primary brand button, so the dropdown stays
          information-first. */}
      <div style={{ borderTop: "1px solid rgba(39,39,42,1)" }} className="p-2">
        <button
          type="button"
          onClick={onDeposit}
          className="flex items-center gap-2.5 w-full px-3 py-2 text-sm rounded-[10px] transition-colors cursor-pointer text-zinc-200 hover:bg-[rgba(39,39,42,0.6)]"
        >
          {/* Icon matches the "Buy / 购买" action in the Dex wallet
              dropdown to keep the "add funds" affordance visually
              consistent across both menus. */}
          <div className="flex items-center justify-center w-7 h-7 rounded-[10px] bg-[rgba(39,39,42,1)] text-zinc-300">
            <CashInOutlinedIcon width={16} height={16} />
          </div>
          {t("extend.hlDeposit.entryShort")}
        </button>
      </div>
    </>
  );
}

function DexAccountMenuContent({
  walletAddress,
  chainNamespace,
  balanceNativeFormatted,
  nativeToken,
  copied,
  onCopy,
  onSignOut,
}: {
  walletAddress: string;
  chainNamespace: string;
  balanceNativeFormatted: string;
  nativeToken: PredefinedToken | undefined;
  copied: boolean;
  onCopy: () => void;
  onSignOut: () => void;
}) {
  const { t } = useTranslation();
  const { chain } = useCurrentChain();
  const { onOpen: openReceiveModal } = useAsyncModal(RECEIVE_MODAL_ID);
  const { onOpen: openWithdrawModal } = useAsyncModal(WITHDRAW_MODAL_ID);
  const { mutate: createOnrampWidgetUrl, isPending: isCreatingOnramp } =
    useCreateOnrampWidgetUrlMutation();

  // Open the fiat on-ramp widget in a new browser tab. The widget URL is
  // single-use and minted server-side by dex-server (POST /api/onramp/
  // widget-url → strategy-routed to Transak or another configured
  // provider). The on-ramp purchases the chain's native token (SOL / ETH /
  // BNB) so the prefilled token matches the wallet shown in this dropdown.
  // To survive popup blockers — which would otherwise strip `window.open`
  // calls made after an `await` — we open `about:blank` synchronously
  // inside the click handler and patch its `location` once the mutation
  // resolves.
  const handleAddCash = useCallback(() => {
    if (!walletAddress || isCreatingOnramp) return;

    const win = window.open("about:blank", "_blank");
    if (win) {
      win.opener = null;
    }

    createOnrampWidgetUrl(
      { chain, walletAddress, cryptoCurrency: nativeToken?.symbol },
      {
        onSuccess: (data) => {
          if (win && !win.closed) {
            win.location.href = data.widgetUrl;
          } else {
            window.open(data.widgetUrl, "_blank", "noopener,noreferrer");
          }
        },
        onError: (err) => {
          if (win && !win.closed) {
            win.close();
          }
          toast.error(err.message || t("extend.account.add_cash_failed"));
        },
      },
    );
  }, [
    chain,
    walletAddress,
    nativeToken,
    isCreatingOnramp,
    createOnrampWidgetUrl,
    t,
  ]);

  return (
    <>
      {/* Wallet address + copy */}
      <div className="p-2">
        <div className="w-full flex items-center gap-3 px-3 py-3.5 rounded-[10px] hover:bg-[rgba(39,39,42,0.5)] transition-all">
          <GradientAvatar seed={walletAddress} size={44} className="rounded-xl" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-zinc-300 truncate">
                {walletAddress ? truncateAddress(walletAddress) : "—"}
              </span>
              {walletAddress && (
                <button
                  type="button"
                  className="p-1 rounded hover:bg-zinc-700 text-zinc-500 hover:text-white transition-colors cursor-pointer"
                  title="Copy Address"
                  onClick={onCopy}
                >
                  {copied ? (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                    </svg>
                  )}
                </button>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs mt-2">
              <span className="text-zinc-500">
                {t("extend.layout.totalBalanceWithSymbol", {
                  symbol: nativeToken?.symbol ?? chainNamespace.toUpperCase(),
                })}
              </span>
              {nativeToken && <TokenIcon symbol={nativeToken.symbol} size={16} />}
              <span className="text-zinc-300 tabular-nums font-medium">
                {balanceNativeFormatted}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div style={{ borderTop: "1px solid rgba(39,39,42,1)" }} className="px-2 py-3">
        <div className="flex items-center justify-around">
          <WalletActionButton
            icon={<ReceiveOutlinedIcon width={18} height={18} />}
            label={t("extend.account.receive")}
            onClick={() => openReceiveModal()}
          />
          <WalletActionButton
            icon={<SendOutlinedIcon width={18} height={18} />}
            label={t("extend.account.withdraw")}
            onClick={() => openWithdrawModal()}
          />
          {/* TODO: Re-enable when the Convert (闪兑) flow is ready.
          <WalletActionButton
            icon={<ConvertOutlinedIcon width={18} height={18} />}
            label={t("extend.account.convert")}
          />
          */}
          <WalletActionButton
            icon={<CashInOutlinedIcon width={18} height={18} />}
            label={t("extend.account.add_cash")}
            onClick={handleAddCash}
          />
        </div>
      </div>

      {/* Sign out */}
      <div style={{ borderTop: "1px solid rgba(39,39,42,1)" }} className="p-2">
        <button
          type="button"
          onClick={onSignOut}
          className="flex items-center gap-2.5 w-full px-3 py-2 text-sm rounded-[10px] transition-colors cursor-pointer text-red-400 hover:bg-red-500/10"
        >
          <div className="flex items-center justify-center w-7 h-7 rounded-[10px] bg-red-500/10">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </div>
          {t("common.signOut")}
        </button>
      </div>
    </>
  );
}

function WalletActionButton({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-1.5 px-4 cursor-pointer group"
    >
      <div className="w-9 h-9 flex items-center justify-center rounded-full bg-zinc-700/60 text-zinc-300 group-hover:bg-zinc-700 group-hover:text-white transition-colors">
        {icon}
      </div>
      <span className="text-xs text-zinc-500 group-hover:text-zinc-300 transition-colors whitespace-nowrap">
        {label}
      </span>
    </button>
  );
}

function formatHlUsdc(value: string | number): string {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return "0";
  if (n === 0) return "0";
  if (n < 0.01) return n.toFixed(6);
  return n.toFixed(2);
}

// ---------------------------------------------------------------------------
// MobileAIAgentLauncher — centered, raised circular FAB punched into the
// mobile tab bar (sm and below) that opens the AI Copilot as a bottom sheet.
//
// Why this lives at the layout level instead of inside ScaffoldFooter:
//   - ScaffoldFooter ships from @liberfi.io/ui-scaffold; we can't add a 5th
//     "tab" slot without a package change. A fixed overlay positioned over
//     the footer area achieves the same visual outcome and stays self-
//     contained.
//   - Desktop already has a draggable AI copilot panel via the bottom
//     toolbar, so we hide this overlay on sm+ to avoid duplication.
// ---------------------------------------------------------------------------
function MobileAIAgentLauncher() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {/* Centered floating button — mobile only. The footer is ~56px tall
          (Scaffold default); the FAB sits with its center on the footer's
          top edge so half of the button visually "punches through". */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t("extend.layout.aiAgentOpen")}
        className={cn(
          "sm:hidden fixed left-1/2 -translate-x-1/2",
          "bottom-[44px] z-[60]",
          "h-14 w-14 rounded-full",
          "flex items-center justify-center",
          "bg-[#C7FF2E] text-black",
          "shadow-[0_8px_28px_-6px_rgba(199,255,46,0.55),0_0_0_4px_rgba(10,10,11,1)]",
          "active:scale-95 transition-transform duration-150 cursor-pointer",
        )}
      >
        <AISparkIcon />
      </button>

      {/* Bottom sheet */}
      {open && (
        <div className="sm:hidden fixed inset-0 z-[70]">
          {/* Backdrop */}
          <button
            type="button"
            aria-label={t("extend.layout.aiAgentClose")}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-[fadeIn_180ms_ease-out]"
          />
          <style>{`
            @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
            @keyframes sheetUp { from { transform: translateY(100%) } to { transform: translateY(0) } }
          `}</style>
          {/* Sheet */}
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t("extend.layout.aiAgentTitle")}
            className="absolute inset-x-0 bottom-0 flex flex-col"
            style={{
              height: "85vh",
              background: "#0a0a0b",
              borderTop: "1px solid rgba(39,39,42,1)",
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              boxShadow: "0 -20px 60px -20px rgba(0,0,0,0.7)",
              animation: "sheetUp 240ms cubic-bezier(0.32, 0.72, 0, 1)",
            }}
          >
            {/* Drag handle + header */}
            <div className="shrink-0 pt-2.5 pb-3 px-4">
              <div className="mx-auto h-1 w-10 rounded-full bg-zinc-700" />
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C7FF2E]/15">
                    <AISparkIcon size={14} color="#C7FF2E" />
                  </div>
                  <span className="text-sm font-semibold text-white">
                    {t("extend.layout.aiAgentTitle")}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={t("extend.layout.aiAgentClose")}
                  className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800/60 transition-colors cursor-pointer"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            </div>
            {/* Copilot body */}
            <div className="flex-1 min-h-0 overflow-hidden">
              <BottomAICopilot />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function AISparkIcon({ size = 22, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3l1.8 4.6L18.5 9.5l-4.7 1.9L12 16l-1.8-4.6L5.5 9.5l4.7-1.9z" fill={color} fillOpacity="0.25" />
      <path d="M19 14l.9 2.3L22 17.2l-2.1.9L19 20.5l-.9-2.4L16 17.2l2.1-.9z" fill={color} fillOpacity="0.4" />
    </svg>
  );
}

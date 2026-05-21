"use client";

import { PropsWithChildren, useCallback } from "react";
import { mainnet, bsc } from "viem/chains";
import {
  PrivyAuthProvider,
  PrivyWalletConnectorProvider,
} from "@liberfi.io/wallet-connector-privy";
import { authenticatePrivy } from "@liberfi/react-backend";

export function AuthProviders({ children }: PropsWithChildren) {
  const exchangeAccessToken = useCallback(async (accessToken: string, identityToken: string) => {
    const result = await authenticatePrivy({
      accessToken,
      identityToken,
    });
    return result.token;
  }, []);

  return (
    <PrivyWalletConnectorProvider
      privyAppId={process.env.NEXT_PUBLIC_PRIVY_APPID}
      privyClientConfig={{
        defaultChain: mainnet,
        supportedChains: [mainnet, bsc],
        appearance: {
          theme: "dark",
          accentColor: "#BCFF2E",
          logo: "/brand.png",
          landingHeader: "Sign in or sign up to Liberfi",
          walletList: [
            "phantom",
            "metamask",
            "okx_wallet",
            "rainbow",
            "solflare",
            "backpack",
            "wallet_connect",
            "detected_ethereum_wallets",
            "detected_solana_wallets",
          ],
          walletChainType: "ethereum-and-solana",
        },
        // Order drives the rendering order in the Privy modal. Wallet is
        // placed first because Liberfi is a self-custodial DEX — most users
        // arrive with an existing wallet and shouldn't have to scroll past
        // social logins to find it. Social methods follow in descending
        // order of expected usage.
        loginMethods: [
          "wallet",
          "email",
          "google",
          "twitter",
          "discord",
          "github",
        ],
        // Create embedded wallets for users who don't have a wallet
        embeddedWallets: {
          ethereum: {
            createOnLogin: "users-without-wallets",
          },
          solana: {
            createOnLogin: "users-without-wallets",
          },
        },
      }}
    >
      <PrivyAuthProvider exchangeAccessToken={exchangeAccessToken}>{children}</PrivyAuthProvider>
    </PrivyWalletConnectorProvider>
  );
}

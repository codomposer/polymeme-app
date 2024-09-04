"use client";

import { PropsWithChildren, useMemo, useState } from "react";
import { ChakraProvider } from "@chakra-ui/react";
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import {
  ConnectionProvider,
  WalletProvider,
} from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import {
  PhantomWalletAdapter,
  SolflareWalletAdapter,
  TorusWalletAdapter,
} from "@solana/wallet-adapter-wallets";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import theme from "@/theme/theme";
import InitializeData from "./initialize.proivder";
import { SOLANA_RPC_URL } from "@/config";

import "@solana/wallet-adapter-react-ui/styles.css";

export default function Provider(props: PropsWithChildren) {
  const [network] = useState(WalletAdapterNetwork.Devnet);
  const endpoint = useMemo(() => SOLANA_RPC_URL, []);
  const queryClient = new QueryClient();

  const wallets = useMemo(
    () => [
      new PhantomWalletAdapter(),
      new SolflareWalletAdapter({ network }),
      new TorusWalletAdapter(),
    ],
    [network]
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <QueryClientProvider client={queryClient}>
            <ChakraProvider theme={theme}>
              <InitializeData />
              {props.children}
            </ChakraProvider>
          </QueryClientProvider>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}

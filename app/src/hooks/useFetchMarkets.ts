import { useState, useEffect, useCallback } from 'react';
import { MarketData } from 'types';
import useProgram from './useProgram';
import { getMarketPda } from 'libs/utils';
import { useWallet } from '@solana/wallet-adapter-react';

const useFetchMarkets = (reload: {}, name: string) => {
  const [market, setMarket] = useState<MarketData>();
  const [markets, setMarkets] = useState<MarketData[]>();
  const program = useProgram();
  const { publicKey } = useWallet();

  const fetchMarkets = useCallback(async (name: string) => {
    if (!program || !publicKey) return;
    try {
      const [market] = getMarketPda(name);

      const markets = (await program.account.market.all()).map(market => market.account);
      setMarkets(markets);

      markets.forEach(market => {
        if (market.marketName === name) {
          setMarket(market);
        }
      });
    } catch (error) {
      console.log(error);
    }
  }, [program, publicKey]);

  useEffect(() => {
    fetchMarkets(name);
  }, [program, fetchMarkets, reload, name]);

  return { market, markets };
};

export default useFetchMarkets;
// @ts-nocheck
"use client";

import { db } from "@/services/firebase";
import {
  collection,
  where,
  getDocs,
  getDoc,
  query,
  orderBy,
  doc,
} from "firebase/firestore";
import {
  Bar,
  HistoryCallback,
  IBasicDataFeed,
  LibrarySymbolInfo,
  OnReadyCallback,
  PeriodParams,
  ResolutionString,
  ResolveCallback,
  SearchSymbolResultItem,
  SearchSymbolsCallback,
  SubscribeBarsCallback,
  SymbolResolveExtension,
} from "../../../public/static/charting_library/charting_library";
import { configurationData, getAllSymbols, getTokenPrice } from "./helpers";
import { subscribeOnStream, unsubscribeFromStream } from "./streaming";

export interface CC_Bar_type extends Bar {
  volumefrom: number;
  volumeto: number;
  conversionType: string;
  conversionSymbol: string;
}

export const lastBarsCache = new Map();

export const datafeed_dummy: IBasicDataFeed = {
  onReady: (callback: OnReadyCallback) => {
    console.log("tv: [onReady]: Method call");
    callback(configurationData);
  },

  searchSymbols: async (
    userInput: string,
    exchange: string,
    symbolType: string,
    onResult: SearchSymbolsCallback
  ) => {
    console.log("tv: [searchSymbols]: Method call");
    const symbols = await getAllSymbols();

    const newSymbols: SearchSymbolResultItem[] = symbols.filter((symbol) => {
      const isExchangeValid = exchange === "" || symbol.exchange === exchange;
      const isFullSymbolContainsInput =
        symbol.full_name.toLowerCase().indexOf(userInput.toLowerCase()) !== -1;
      return isExchangeValid && isFullSymbolContainsInput;
    });

    onResult(newSymbols);
  },

  // @ts-ignore
  resolveSymbol: async (
    symbolName: string,
    onResolve: ResolveCallback,
    onError: ErrorCallback,
    extension?: SymbolResolveExtension | undefined
  ) => {
    console.log("tv: [resolveSymbol]: Method call", { symbolName });

    const currentUrl = window.location.href;
    const tokenId = currentUrl.split("/").pop();
    if (!tokenId) {
      console.log("tv: [resolveSymbol]: Cannot resolve tokenId", tokenId);
      onError(
        new DOMException("tv: [resolveSymbol]: err Cannot resolve tokenId")
      );
    }

    const symbolItemQuery = await getDoc(doc(db, "tokens", tokenId));

    if (!symbolItemQuery.exists) {
      console.log("tv: [resolveSymbol]: Cannot resolve symbol", { symbolName });
      onError(
        new DOMException("tv: [resolveSymbol]: err Cannot resolve symbol")
      );
      return;
    }
    const symbolItem = symbolItemQuery.data();

    console.log("Token", symbolItem);

    const symbolInfo: LibrarySymbolInfo = {
      name: symbolItem?.symbol,
      full_name: symbolItem?.symbol,
      ticker: symbolItem?.mint,
      description: symbolItem?.symbol,
      tokenId: symbolItem?.mint,
      type: symbolItem?.type,
      session: "24x7",
      exchange: "APE",
      listed_exchange: "APE",
      timezone: "Etc/UTC",
      format: "price",
      pricescale: 10 ** 12,
      minmov: 1,
      has_intraday: true,
      has_no_volume: true, // whether to show volume bars or not
      has_weekly_and_monthly: false,
      supported_resolutions:
        configurationData.supported_resolutions as ResolutionString[],
      volume_precision: 2,
      data_status: "streaming",
    };

    console.log("tv: [resolveSymbol]: Symbol resolved", { symbolName });
    onResolve(symbolInfo);
  },

  // @ts-ignore
  getBars: async (
    symbolInfo: LibrarySymbolInfo,
    resolution: ResolutionString,
    periodParams: PeriodParams,
    onResult: HistoryCallback,
    onError: ErrorCallback
  ) => {
    const { from, to, firstDataRequest } = periodParams;

    try {
      /*console.log(
      firstDataRequest,
      "tv: [getBars]: Method call",
      symbolInfo,
      resolution,
      from,
      to,
      new Date(from * 1000),
      new Date(to * 1000)
    );*/

      const tradeQueryBuilder = [
        collection(db, "activities"),
        where("queryTokenMint", "==", symbolInfo?.tokenId),
        orderBy("timestamp", "asc"),
      ];

      const tradeQuery = query(...tradeQueryBuilder);
      const querySnapshot = await getDocs(tradeQuery);
      let trades: any = [];

      querySnapshot.forEach((doc) => {
        trades.push(doc.data());
      });

      if (firstDataRequest) {
        let time = new Date(trades[0].timestamp.seconds * 1000);
        time.setSeconds(0);
        time.setMilliseconds(0);
        const accumTrades = trades.reduce((acc: any, trade: any) => {
          let currentTime = new Date(trade.timestamp.seconds * 1000);
          currentTime.setSeconds(0);
          currentTime.setMilliseconds(0);

          let candle = acc[currentTime.getTime()];

          if (candle) {
            acc[currentTime.getTime()].push(trade);
          } else {
            acc[currentTime.getTime()] = [trade];
          }

          return acc;
        }, {});

        const candles = [];
        for (const key in accumTrades) {
          let prevState: number = 0;
          if (candles.length === 0) {
            prevState = getTokenPrice(trades[0]) ?? 0;
          } else {
            prevState = candles[candles.length - 1].close ?? 0;
          }
          const intTrades = accumTrades[key];
          const open = prevState;

          const close = getTokenPrice(intTrades[intTrades.length - 1]);
          const high = Math.max(
            Math.max(
              ...intTrades.map((trade: any) => getTokenPrice(trade)),
              open
            )
          );
          const low = Math.min(
            Math.min(...intTrades.map((trade: any) => getTokenPrice(trade))),
            open
          );
          candles.push({
            time: parseInt(key),
            open,
            close,
            high,
            low,
          });
        }
        const lastBar = candles[candles.length - 1];

        onResult(candles);
        lastBarsCache.set(symbolInfo?.full_name, {
          ...lastBar,
        });
      } else
        onResult([], {
          noData: true,
        });
    } catch (error: any) {
      console.log("tv: [getBars]: Get error", error);
      onError(new DOMException("tv: [getBars]: Get error", error));
    }
  },

  subscribeBars: async (
    symbolInfo: LibrarySymbolInfo,
    resolution: ResolutionString,
    onTick: SubscribeBarsCallback,
    listenerGuid: string,
    onResetCacheNeededCallback: () => void
  ) => {
    console.log(
      "tv: [subscribeBars]: Method call with listenerGuid:",
      listenerGuid
    );
    subscribeOnStream(
      symbolInfo,
      resolution,
      onTick,
      listenerGuid,
      onResetCacheNeededCallback,
      lastBarsCache.get(symbolInfo?.full_name)
    );
  },

  unsubscribeBars: (subscriberUID: string) => {
    console.log(
      "tv: [unsubscribeBars]: Method call with subscriberUID:",
      subscriberUID
    );
    unsubscribeFromStream(subscriberUID);
  },
};

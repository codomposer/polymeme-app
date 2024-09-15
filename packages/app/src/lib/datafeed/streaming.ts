// @ts-nocheck
import { getNextDailyBarTime, getTokenPrice } from "./helpers";
import {
  LibrarySymbolInfo,
  ResolutionString,
  SubscribeBarsCallback
} from "../../../public/static/charting_library";
import {
  DocumentData,
  Timestamp,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  where
} from "firebase/firestore";
import { db } from "@/services/firebase";

const firestoreUnsubscribeMap = new Map();

let unsubscribe: any;
export async function subscribeOnStream(
  symbolInfo: LibrarySymbolInfo,
  resolution: ResolutionString,
  onRealtimeCallback: SubscribeBarsCallback,
  subscriberUID: string,
  onResetCacheNeededCallback: () => void,
  lastDailyBar: any,
) {
  const channelString = `0~${symbolInfo?.name}~${symbolInfo?.tokenId}`;

  const handler = {
    id: subscriberUID,
    callback: onRealtimeCallback
  };

  let subscriptionItem = firestoreUnsubscribeMap.get(channelString);
  if (subscriptionItem) {
    // already subscribed to the channel, use the existing subscription
    subscriptionItem.handlers.push(handler);
    return;
  }

  subscriptionItem = {
    subscriberUID,
    resolution,
    lastDailyBar,
    handlers: [handler]
  };

  firestoreUnsubscribeMap.set(channelString, subscriptionItem);
  const q = query(
    collection(db, "trades"),
    limit(1),
    orderBy("createdAt", "desc"),
    where("createdAt", ">=", Timestamp.fromDate(new Date(Date.now())))
  );
  unsubscribe = onSnapshot(q, async (snapshot) => {
    let trades: DocumentData[] = [];
    snapshot.forEach((doc) => {
      const parsed = doc.data();
      trades.push(parsed);
    });

    const channelString = firestoreUnsubscribeMap.keys().next().value;

    const subscription = firestoreUnsubscribeMap.get(channelString);
    const lastBar = subscription?.lastDailyBar;

    const token = channelString.split("~")[2];

    const trade = trades.filter((trade) => trade.tokenId === token)[0];
    if (lastBar && trades.length > 0) {


      const closePrice = getTokenPrice(trade);

      let bar = {
        ...lastBar,
        high: Math.max(lastBar?.open, closePrice),
        low: Math.min(lastBar?.open, closePrice),
        close: closePrice
      };

      const nextDailyBarTime = getNextDailyBarTime(lastBar.time);
      if (trade?.createdAt?.seconds * 1000 >= nextDailyBarTime) {
        bar = {
          time: trade.createdAt.seconds * 1000,
          open: lastBar?.close,
          high: getTokenPrice(trade),
          low: getTokenPrice(trade),
          close: getTokenPrice(trade)
        };
        // console.log("tv: [socket] Generate new bar", bar);
      }

      // console.log("tv: [socket] Update the latest bar by price", getTokenPrice(trade));

      subscription.lastDailyBar = bar;
      subscription.handlers.forEach((handler: any) => handler.callback(bar));
    } else if (!lastBar && trades.length > 0) {
      let bar = {
        time: trade.createdAt.seconds * 1000,
        open: getTokenPrice(trade),
        high: getTokenPrice(trade),
        low: getTokenPrice(trade),
        close: getTokenPrice(trade)
      };
      subscription.lastDailyBar = bar;
      subscription.handlers.forEach((handler: any) => handler.callback(bar));
    }
  });
  console.log("[subscribeBars]: Subscribe to streaming. Channel:", channelString);
}

export function unsubscribeFromStream(subscriberUID: string) {
  // find a subscription with id === subscriberUID
  for (const channelString of firestoreUnsubscribeMap.keys()) {
    const subscriptionItem = firestoreUnsubscribeMap.get(channelString);
    const handlerIndex = subscriptionItem.handlers.findIndex(
      (handler: any) => handler.id === subscriberUID
    );

    if (handlerIndex !== -1) {
      // remove from handlers
      subscriptionItem.handlers.splice(handlerIndex, 1);

      if (subscriptionItem.handlers.length === 0) {
        // unsubscribe from the channel, if it was the last handler
        // console.log("[unsubscribeBars]: Unsubscribe from streaming. Channel:",channelString);
        if (unsubscribe) { 
          unsubscribe();
          unsubscribe = null
        }
        firestoreUnsubscribeMap.delete(channelString);
        break;
      }
    }
  }
}

import {
  collection,
  doc,
  updateDoc,
  increment,
  query,
  orderBy,
  limit,
  where,
  or,
  getDocs,
  startAfter,
  getDoc,
  runTransaction,
  QueryConstraint,
  Timestamp
} from "firebase/firestore";

import { db } from "@/services/firebase";

export const getTopMarkets = async () => {
  try {
    const marketsRef = collection(db, "markets");

    const queryConstraints: QueryConstraint[] = [];

    queryConstraints.push(limit(6));

    const marketsQuery = query(marketsRef, ...queryConstraints);

    const querySnapshot = await getDocs(marketsQuery);

    const markets: any[] = querySnapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    }));

    return markets;
  } catch (err) {
    console.log("fetching top markets error", err)
    throw Error("fetching top markets error")
  }
}

export const getMarketsByPage = async (filter: string, pageParam: string, lim: number) => {
  try {
    const marketsRef = collection(db, "markets");

    const queryConstraints: QueryConstraint[] = [];

    queryConstraints.push(limit(lim));

    const currentTime = Timestamp.now();

    if (filter === "trending") {
      queryConstraints.push(orderBy("outcomeResolved", "asc"));
    }

    if (filter === "6h") {
      const sixHoursAgo = new Timestamp(currentTime.seconds - 6 * 60 * 60, currentTime.nanoseconds);

      queryConstraints.push(where("createdAt", ">=", sixHoursAgo.seconds));
    }

    if (filter === "24h") {
      const twentyFourHoursAgo = new Timestamp(currentTime.seconds - 24 * 60 * 60, currentTime.nanoseconds);

      queryConstraints.push(where("createdAt", ">=", twentyFourHoursAgo.seconds));
    }

    if (filter === "pot") {
      queryConstraints.push(orderBy("pot", "desc"));
    }

    // Handle the 'holders' filter
    if (filter === "holders") {
      // Fetch all holder documents to sum amounts per marketId
      const holdersRef = collection(db, "holders");
      const holdersSnapshot = await getDocs(holdersRef);

      // Sum amounts per marketId
      const marketHolderSumMap: { [key: string]: number } = {};

      holdersSnapshot.forEach((doc) => {
        const holderData = doc.data();
        const marketId = holderData.marketId;
        const amount = holderData.amount;

        if (!marketHolderSumMap[marketId]) {
          marketHolderSumMap[marketId] = 0;
        }
        marketHolderSumMap[marketId] += amount;
      });

      // Sort marketIds by summed amount from big to small
      const sortedMarketIds = Object.keys(marketHolderSumMap)
        .sort((a, b) => marketHolderSumMap[b] - marketHolderSumMap[a])
        .slice(0, lim); // Limit to the requested number of markets

      console.log("sortedMarketIds", sortedMarketIds)

      // Fetch markets by sorted marketIds
      const marketsPromises = sortedMarketIds.map((marketId) => getDoc(doc(marketsRef, marketId)));
      const marketDocs = await Promise.all(marketsPromises);

      const markets = marketDocs
        .filter((doc) => doc.exists())
        .map((doc) => ({
          ...doc.data(),
          id: doc.id,
          totalHolderAmount: marketHolderSumMap[doc.id], // Include total holder amount in the result
        }));

      // Handle pagination for holders
      if (pageParam) {
        const docSnap = await getDoc(doc(marketsRef, pageParam));
        if (docSnap.exists()) {
          queryConstraints.push(startAfter(docSnap));
        }
      }

      return markets;
    }

    if (filter === "recent-closed") {
      const twentyFourHoursAgo = new Timestamp(currentTime.seconds - 24 * 60 * 60, currentTime.nanoseconds);

      queryConstraints.push(where("expiresAt", ">=", twentyFourHoursAgo.seconds));
    }

    if (pageParam) {
      const docSnap = await getDoc(doc(marketsRef, pageParam));
      if (docSnap.exists()) {
        queryConstraints.push(startAfter(docSnap));
      }
    }

    const marketsQuery = query(marketsRef, ...queryConstraints);

    const querySnapshot = await getDocs(marketsQuery);

    const markets: any[] = querySnapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    }));

    return markets;
  } catch (err) {
    console.log("fetching markets error", err)
    throw Error("fetching markets error")
  }
}
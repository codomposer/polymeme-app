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

    if (filter === "6h") {
      const currentTime = Timestamp.now();
      const sixHoursAgo = new Timestamp(currentTime.seconds - 6 * 60 * 60, currentTime.nanoseconds);

      queryConstraints.push(where("createdAt", ">=", sixHoursAgo.seconds));
    }

    if (filter === "24h") {
      const currentTime = Timestamp.now();
      const twentyFourHoursAgo = new Timestamp(currentTime.seconds - 24 * 60 * 60, currentTime.nanoseconds);

      queryConstraints.push(where("createdAt", ">=", twentyFourHoursAgo.seconds));
    }

    if (filter === "largest") {
      const currentTime = Timestamp.now();
      const twentyFourHoursAgo = new Timestamp(currentTime.seconds - 24 * 60 * 60, currentTime.nanoseconds);

      queryConstraints.push(where("createdAt", ">=", twentyFourHoursAgo.seconds));
    }

    if (filter === "recent-closed") {
      const currentTime = Timestamp.now();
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
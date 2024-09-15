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
  Timestamp,
} from "firebase/firestore";

import { db } from "@/services/firebase";

export const getTopMarkets = async () => {
  try {
    const marketsRef = collection(db, "markets");

    const queryConstraints: QueryConstraint[] = [];

    queryConstraints.push(orderBy("outcomeResolved", "asc"));
    queryConstraints.push(limit(6));

    const marketsQuery = query(marketsRef, ...queryConstraints);

    const querySnapshot = await getDocs(marketsQuery);

    const markets: any[] = querySnapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    }));

    return markets;
  } catch (err) {
    console.log("fetching top markets error", err);
    throw Error("fetching top markets error");
  }
};

export const getMarketsByPage = async (
  filter: string,
  pageParam: string,
  lim: number
) => {
  try {
    const marketsRef = collection(db, "markets");

    const queryConstraints: QueryConstraint[] = [];

    queryConstraints.push(limit(lim));

    const currentTime = Timestamp.now();

    if (filter === "trending") {
      queryConstraints.push(orderBy("outcomeResolved", "asc"));
    }

    if (filter === "6h") {
      const sixHoursAgo = new Timestamp(
        currentTime.seconds - 6 * 60 * 60,
        currentTime.nanoseconds
      );

      queryConstraints.push(where("createdAt", ">=", sixHoursAgo.seconds));
    }

    if (filter === "24h") {
      const twentyFourHoursAgo = new Timestamp(
        currentTime.seconds - 24 * 60 * 60,
        currentTime.nanoseconds
      );

      queryConstraints.push(
        where("createdAt", ">=", twentyFourHoursAgo.seconds)
      );
    }

    if (filter === "pot") {
      queryConstraints.push(orderBy("pot", "desc"));
    }

    if (filter === "holders") {
      queryConstraints.push(orderBy("holders", "desc"));
    }

    if (filter === "activities") {
      queryConstraints.push(orderBy("activities", "desc"));
    }

    if (filter === "leaderboard") {
      queryConstraints.push(where("outcomeResolved", "==", false));
      queryConstraints.push(orderBy("activities", "desc"));
    }

    if (filter === "recent-closed") {
      const twentyFourHoursAgo = new Timestamp(
        currentTime.seconds - 24 * 60 * 60,
        currentTime.nanoseconds
      );

      queryConstraints.push(
        where("expiresAt", ">=", twentyFourHoursAgo.seconds)
      );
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
    console.log("fetching markets error", err);
    throw Error("fetching markets error");
  }
};

export const getMarkets = async () => {
  try {
    const marketsRef = collection(db, "markets");

    const queryConstraints: QueryConstraint[] = [];

    const marketsQuery = query(marketsRef, ...queryConstraints);

    const querySnapshot = await getDocs(marketsQuery);

    const markets: any[] = querySnapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    }));

    const totalMarkets = markets.length;
    const sumPda = markets.reduce((sum, item) => sum + item.pot / 1e9, 0);

    return { totalMarkets, sumPda };
  } catch (err) {
    console.log("fetching markets error", err);
    throw Error("fetching markets error");
  }
};

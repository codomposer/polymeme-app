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

export const getActivities = async (marketId: string): Promise<IActivity[]> => {
  try {
    const marketsRef = collection(db, "activities");

    const queryConstraints: QueryConstraint[] = [];

    queryConstraints.push(where("marketId", "==", marketId))
    queryConstraints.push(limit(8));

    const marketsQuery = query(marketsRef, ...queryConstraints);

    const querySnapshot = await getDocs(marketsQuery);

    const markets: any[] = querySnapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    }));

    return markets;
  } catch (err) {
    console.log("fetching activities error", err)
    throw Error("fetching activities error")
  }
}
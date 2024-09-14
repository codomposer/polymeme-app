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

export const getActivities = async (marketId: string): Promise<IActivity[]> => {
  try {
    const activitiesRef = collection(db, "activities");

    const queryConstraints: QueryConstraint[] = [];

    queryConstraints.push(where("marketId", "==", marketId));
    queryConstraints.push(orderBy("timestamp", "desc"));
    queryConstraints.push(limit(8));

    const activitiesQuery = query(activitiesRef, ...queryConstraints);

    const querySnapshot = await getDocs(activitiesQuery);

    if (querySnapshot.empty) {
      return [];
    }

    const activities: any[] = querySnapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    }));

    return activities;
  } catch (err) {
    console.log("fetching activities error", err);
    throw Error("fetching activities error");
  }
};

export const getActivityChartData = async (
  marketId: string
): Promise<IActivity[]> => {
  try {
    const activitiesRef = collection(db, "activities");

    const queryConstraints: QueryConstraint[] = [];

    queryConstraints.push(where("marketId", "==", marketId));
    queryConstraints.push(orderBy("timestamp", "desc"));
    queryConstraints.push(limit(8));

    const activitiesQuery = query(activitiesRef, ...queryConstraints);

    const querySnapshot = await getDocs(activitiesQuery);

    if (querySnapshot.empty) {
      return [];
    }

    const activities: any[] = querySnapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    }));

    return activities;
  } catch (err) {
    console.log("fetching activities error", err);
    throw Error("fetching activities error");
  }
};

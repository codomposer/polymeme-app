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

export const getPointByUserId = async (
  userId: string
): Promise<{ rank: number; profile: IProfile | null }> => {
  try {
    const profilesRef = collection(db, "profiles");

    const queryConstraints: QueryConstraint[] = [];

    // Order by pointsTotal in descending order
    queryConstraints.push(orderBy("pointsTotal", "desc"));

    // Create the query
    const profilesQuery = query(profilesRef, ...queryConstraints);

    // Fetch the profiles from Firestore
    const querySnapshot = await getDocs(profilesQuery);

    // Map the data into an array and include ranking
    const profiles: IProfile[] = querySnapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    })) as any[];

    // Find the profile with the matching userId and its ranking
    let userProfile: IProfile | null = null;
    let rank = -1;

    profiles.forEach((profile, index) => {
      if (profile.address === userId) {
        userProfile = profile;
        rank = index + 1;
      }
    });

    return { rank, profile: userProfile };
  } catch (err) {
    console.log("fetching profiles ranking error", err);
    throw Error("fetching profiles ranking error");
  }
};

export const getLeaderBoard = async (filter: string) => {
  try {
    const profilesRef = collection(db, "profiles");

    const queryConstraints: QueryConstraint[] = [];

    if (filter === "past-week") {
      const currentTime = Timestamp.now();
      const aWeekAgo = new Timestamp(
        currentTime.seconds - 7 * 24 * 60 * 60,
        currentTime.nanoseconds
      );

      queryConstraints.push(where("pointUpdatedAt", ">=", aWeekAgo.seconds));
    }
    queryConstraints.push(orderBy("pointsTotal", "desc"));
    queryConstraints.push(limit(10));

    const profilesQuery = query(profilesRef, ...queryConstraints);

    const querySnapshot = await getDocs(profilesQuery);

    const profiles: IProfile[] = querySnapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    })) as any[];

    return profiles;
  } catch (err) {
    console.log("fetching leaderboard error", err);
    throw Error("fetching leaderboard error");
  }
};

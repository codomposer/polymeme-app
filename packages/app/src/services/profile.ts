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
import { ProfileModel } from "@/models/Profile";
import { shortenWalletAddress } from "@/lib/utils";

export const createOrUpdateProfile = async (
  address: string,
  name: string,
  image: string
) => {
  let profile = await ProfileModel.get(address);
  // create profile
  if (!profile) {
    profile = {
      address,
      createdAt: Math.floor(new Date().getTime() / 1000),
      image: "",
      name: shortenWalletAddress(address),
      pointsTotal: 0,
    };
    await ProfileModel.create(address, profile);
    return profile;
  }

  // update profile
  if (name && name != profile.name) {
    await ProfileModel.update(address, {
      name,
    });
  }

  // update image
  if (image && image != profile.image) {
    await ProfileModel.update(address, {
      image,
    });
  }
  return profile;
};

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
import { v4 as uuidv4 } from "uuid";

import { db } from "@/services/firebase";
import { CommentModel } from "@/models/Comment";
import { ProfileModel } from "@/models/Profile";

export const getComments = async (marketId: string): Promise<IComment[]> => {
  try {
    const commentsRef = collection(db, "comments");

    const queryConstraints: QueryConstraint[] = [];

    queryConstraints.push(where("marketId", "==", marketId));
    queryConstraints.push(orderBy("timestamp", "desc"));
    queryConstraints.push(limit(8));

    const commentsQuery = query(commentsRef, ...queryConstraints);

    const querySnapshot = await getDocs(commentsQuery);

    const comments: any[] = querySnapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    }));

    // Function to rearrange comments based on parentCommentId
    const arrangeComments = (comments: IComment[]): IComment[] => {
      const commentMap: { [key: string]: IComment } = {};

      // First, organize all comments in a map by their id
      comments.forEach((comment) => {
        commentMap[comment.id!] = { ...comment, replies: [] };
      });

      const rootComments: IComment[] = [];

      // Now, iterate over the comments and link replies to their parent
      comments.forEach((comment) => {
        if (comment.parentCommentId) {
          // If the comment has a parent, append it as a reply to the parent comment
          if (commentMap[comment.parentCommentId]) {
            commentMap[comment.parentCommentId].replies!.push(comment);
          }
        } else {
          // If the comment has no parent, it is a root-level comment
          rootComments.push(commentMap[comment.id!]);
        }
      });

      return rootComments;
    };

    // Call the function to arrange comments
    const arrangedComments = arrangeComments(comments);

    return arrangedComments;
  } catch (err) {
    console.log("fetching comments error", err);
    throw Error("fetching comments error");
  }
};

export const createComment = async (
  marketId: string,
  userId: string,
  content: string,
  parentCommentId: string | null
) => {
  try {
    await CommentModel.create(uuidv4(), {
      marketId,
      userId,
      content,
      timestamp: Math.floor(new Date().getTime() / 1000),
      parentCommentId,
    });

    // Update Point Model
    const profile = await ProfileModel.get(userId);

    if (!profile) {
      await ProfileModel.create(userId, {
        address: userId,
        createdAt: Math.floor(new Date().getTime() / 1000),
        image: "",
        name: "",
        pointsTotal: 1,
        pointUpdatedAt: Math.floor(new Date().getTime() / 1000),
      });
    } else {
      await ProfileModel.update(userId, {
        pointsTotal: profile.pointsTotal + 1,
        pointUpdatedAt: Math.floor(new Date().getTime() / 1000),
      });
    }

    return true;
  } catch (err) {
    console.log("fetching comments error", err);
    throw Error("fetching comments error");
  }
};

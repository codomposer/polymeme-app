import { z } from 'zod';
import { FirestoreCRUD } from '@/services/firestoreCRUD';

const CommentSchema = z.object({
  marketId: z.string(),
  userId: z.string(),
  content: z.string(),
  timestamp: z.number(),
  parentCommentId: z.string().optional().nullable(),
});

export type Comment = z.infer<typeof CommentSchema>;
export const modelName = "comments";

export const CommentModel = new FirestoreCRUD(modelName, CommentSchema); 
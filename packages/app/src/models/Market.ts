import { z } from 'zod';
import { FirestoreCRUD } from '@/services/firestoreCRUD';

const MarketSchema = z.object({
  pda: z.string(),
  creator: z.string(),
  name: z.string(),
  description: z.string(),
  createdAt: z.number(),
  expiresAt: z.number(),
  queryTokenMint: z.string(),
  query: z.number(),
  target: z.number(),
  yesTokenMint: z.string(),
  noTokenMint: z.string(),
  outcomeResolved: z.boolean(),
  curveParamA: z.number(),
  curveParamB: z.number(),
  pot: z.number(),
  holders: z.array(z.string()),
  activityId: z.string(),
  commentId: z.string(),
});

export type Market = z.infer<typeof MarketSchema>;
export const modelName = "markets";

export const MarketModel = new FirestoreCRUD(modelName, MarketSchema); 
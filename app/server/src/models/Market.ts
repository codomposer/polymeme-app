import { z } from 'zod';
import { FirestoreCRUD } from '../utils/firestoreCRUD';

const MarketSchema = z.object({
  pda: z.string(),
  creator: z.string(),
  name: z.string(),
  description: z.string(),
  type: z.number(), // 1: crypto market, 2: manual market 
  iconUrl: z.string(),
  bannerUrl: z.string(),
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
  holders: z.number(),
  activities: z.number(),
});

export type Market = z.infer<typeof MarketSchema>;
export const modelName = "markets";

export const MarketModel = new FirestoreCRUD(modelName, MarketSchema);
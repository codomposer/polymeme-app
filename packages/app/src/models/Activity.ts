import { z } from 'zod';
import { FirestoreCRUD } from '@/services/firestoreCRUD';

const ActivitySchema = z.object({
  activityId: z.string(),
  type: z.string(),
  userId: z.string(),
  marketId: z.string(),
  queryTokenMint: z.string(),
  amount: z.number(),
  solAmount: z.number(),
  timestamp: z.number(),
});

export type MarActivityket = z.infer<typeof ActivitySchema>;
export const modelName = "activities";

export const ActivityModel = new FirestoreCRUD(modelName, ActivitySchema); 
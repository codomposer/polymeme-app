import { z } from 'zod';
import { FirestoreCRUD } from '@/services/firestoreCRUD';

const HolderSchema = z.object({
  marketId: z.string(),
  userId: z.string(),
  amount: z.number(),
  timestamp: z.number(),
});

export type MarHolderket = z.infer<typeof HolderSchema>;
export const modelName = "holders";

export const HolderModel = new FirestoreCRUD(modelName, HolderSchema); 
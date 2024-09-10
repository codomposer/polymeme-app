import { z } from "zod"
import { FirestoreCRUD } from "@/services/firestoreCRUD"

const ActivitySchema = z.object({
  type: z.string(),
  userId: z.string(),
  marketId: z.string(),
  queryTokenMint: z.string(),
  solAmount: z.number(),
  amount: z.number(),
  timestamp: z.number(),
})

export type MarActivityket = z.infer<typeof ActivitySchema>
export const modelName = "activities"

export const ActivityModel = new FirestoreCRUD(modelName, ActivitySchema)

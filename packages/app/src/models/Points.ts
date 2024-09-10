import { z } from "zod";
import { FirestoreCRUD } from "../services/firestoreCRUD";

const pointsSchema = z.object({
  userId: z.string(),
  points: z.number().int().min(0),
  earnedAt: z.date().transform((str) => new Date(str)), // Date when points were earned
  description: z.string().optional() // Optional description of how points were earned
});
export type Points = z.infer<typeof pointsSchema>;
export const modelName = "points";

export const pointsModel = new FirestoreCRUD(modelName, pointsSchema);

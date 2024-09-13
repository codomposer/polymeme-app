import { z } from "zod";
import { FirestoreCRUD } from "@/services/firestoreCRUD";

const profileSchema = z.object({
  address: z.string(),
  createdAt: z.number(),
  image: z.string(),
  name: z.string(),
  pointsTotal: z.number().int().min(0).optional(),
  pointUpdatedAt: z.number(),
});

export type Profile = z.infer<typeof profileSchema>;
export const modelName = "profiles";

export const ProfileModel = new FirestoreCRUD(modelName, profileSchema);

import { z } from "zod";

export const createRecommendationSchema = z.object({
  projectId: z.string().cuid(),
  title: z.string().min(1).max(255),
  description: z.string().min(1),
  impact: z.enum(["HIGH", "MEDIUM", "LOW"]),
  affectedPages: z.number().int().min(0).optional(),
});

export type CreateRecommendationInput = z.infer<
  typeof createRecommendationSchema
>;

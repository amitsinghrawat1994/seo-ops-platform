import { prisma } from "@/lib/db/prisma";
import type { CreateRecommendationInput } from "@/lib/validation/recommendation.schema";

export async function listRecommendations(projectId: string) {
  return prisma.recommendation.findMany({
    where: { projectId },
    orderBy: [{ impact: "asc" }, { createdAt: "desc" }],
  });
}

export async function createRecommendation(
  crawlId: string,
  input: CreateRecommendationInput,
) {
  // NOTE: input.projectId is validated by Zod schema.
  // TODO: verify input.projectId belongs to the authenticated user's org before writing.
  // TODO: verify crawlId belongs to input.projectId before writing.
  return prisma.recommendation.create({
    data: {
      projectId: input.projectId,
      crawlId,
      title: input.title,
      description: input.description,
      impact: input.impact,
      affectedPages: input.affectedPages ?? 0,
    },
  });
}

import { type NextRequest } from "next/server";
import { createRecommendationSchema } from "@/lib/validation/recommendation.schema";
import { createRecommendation } from "@/server/recommendations/recommendation.service";
import { created, validationError, serverError } from "@/lib/api/response";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ crawlId: string }> },
) {
  try {
    const { crawlId } = await params;
    // TODO: requireAuth() — verify caller is a member of the org that owns this crawl.
    const body: unknown = await request.json();
    const parsed = createRecommendationSchema.safeParse(body);
    if (!parsed.success) return validationError(parsed.error.issues);
    // parsed.data.projectId is Zod-validated as a cuid string.
    // TODO: verify crawlId belongs to parsed.data.projectId before writing.
    const recommendation = await createRecommendation(crawlId, parsed.data);
    return created(recommendation);
  } catch (err) {
    return serverError(err);
  }
}

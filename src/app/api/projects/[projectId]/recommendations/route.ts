import { type NextRequest } from "next/server";
import { listRecommendations } from "@/server/recommendations/recommendation.service";
import { ok, serverError } from "@/lib/api/response";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> },
) {
  try {
    const { projectId } = await params;
    // TODO: requireAuth() — verify caller is a member of the org that owns projectId.
    const recommendations = await listRecommendations(projectId);
    return ok(recommendations);
  } catch (err) {
    return serverError(err);
  }
}

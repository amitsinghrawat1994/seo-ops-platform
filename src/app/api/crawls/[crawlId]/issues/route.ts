import { type NextRequest } from "next/server";
import { listIssues } from "@/server/issues/issue.service";
import { ok, serverError } from "@/lib/api/response";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ crawlId: string }> },
) {
  try {
    const { crawlId } = await params;
    // TODO: requireAuth() — verify crawl.project.organizationId matches caller's org.
    const sp = request.nextUrl.searchParams;
    // Use || instead of ?? so that an empty string (?page=) falls back to the default.
    const page = Math.max(1, parseInt(sp.get("page") || "1", 10));
    const limit = Math.min(
      100,
      Math.max(1, parseInt(sp.get("limit") || "20", 10)),
    );
    const result = await listIssues(crawlId, { page, limit });
    return ok(result);
  } catch (err) {
    return serverError(err);
  }
}

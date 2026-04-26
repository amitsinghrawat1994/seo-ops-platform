import { type NextRequest } from "next/server";
import { getCrawl } from "@/server/crawls/crawl.service";
import { ok, notFound, serverError } from "@/lib/api/response";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ crawlId: string }> },
) {
  try {
    const { crawlId } = await params;
    // TODO: requireAuth() — verify crawl.project.organizationId matches caller's org.
    const crawl = await getCrawl(crawlId);
    if (!crawl) return notFound("Crawl");
    return ok(crawl);
  } catch (err) {
    return serverError(err);
  }
}

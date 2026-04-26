import { type NextRequest } from "next/server";
import { createCrawlSchema } from "@/lib/validation/crawl.schema";
import { listCrawls, createCrawl } from "@/server/crawls/crawl.service";
import { ok, created, validationError, serverError } from "@/lib/api/response";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> },
) {
  try {
    const { projectId } = await params;
    // TODO: requireAuth() — verify caller is a member of the org that owns projectId.
    const crawls = await listCrawls(projectId);
    return ok(crawls);
  } catch (err) {
    return serverError(err);
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> },
) {
  try {
    const { projectId } = await params;
    // TODO: requireAuth() — verify caller is OWNER or ADMIN of the org that owns projectId.
    const body: unknown = await request.json();
    const parsed = createCrawlSchema.safeParse(body);
    if (!parsed.success) return validationError(parsed.error.issues);
    const crawl = await createCrawl(projectId, parsed.data);
    return created(crawl);
  } catch (err) {
    return serverError(err);
  }
}

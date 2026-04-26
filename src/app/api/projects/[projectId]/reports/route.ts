import { type NextRequest } from "next/server";
import { listReports } from "@/server/reports/report.service";
import { ok, serverError } from "@/lib/api/response";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> },
) {
  try {
    const { projectId } = await params;
    // TODO: requireAuth() — verify caller is a member of the org that owns projectId.
    const reports = await listReports(projectId);
    return ok(reports);
  } catch (err) {
    return serverError(err);
  }
}

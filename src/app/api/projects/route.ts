import { type NextRequest } from "next/server";
import { createProjectSchema } from "@/lib/validation/project.schema";
import { listProjects, createProject } from "@/server/projects/project.service";
import {
  ok,
  created,
  badRequest,
  validationError,
  serverError,
} from "@/lib/api/response";

export async function GET(request: NextRequest) {
  try {
    // TODO: requireAuth() — replace organizationId query param with ctx.organizationId from session.
    // TODO: verify caller is an active member of organizationId.
    const organizationId = request.nextUrl.searchParams.get("organizationId");
    if (!organizationId)
      return badRequest("organizationId query param is required");
    const projects = await listProjects(organizationId);
    return ok(projects);
  } catch (err) {
    return serverError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    // TODO: requireAuth() — verify caller is OWNER or ADMIN of parsed.data.organizationId.
    const body: unknown = await request.json();
    const parsed = createProjectSchema.safeParse(body);
    if (!parsed.success) return validationError(parsed.error.issues);
    const project = await createProject(parsed.data);
    return created(project);
  } catch (err) {
    return serverError(err);
  }
}

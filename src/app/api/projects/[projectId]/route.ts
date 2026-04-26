import { type NextRequest } from "next/server";
import { updateProjectSchema } from "@/lib/validation/project.schema";
import {
  getProject,
  updateProject,
  deleteProject,
} from "@/server/projects/project.service";
import {
  ok,
  noContent,
  validationError,
  notFound,
  serverError,
} from "@/lib/api/response";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> },
) {
  try {
    const { projectId } = await params;
    // TODO: requireAuth() — verify caller is a member of project.organizationId.
    const project = await getProject(projectId);
    if (!project) return notFound("Project");
    return ok(project);
  } catch (err) {
    return serverError(err);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> },
) {
  try {
    const { projectId } = await params;
    // TODO: requireAuth() — verify caller is a member of project.organizationId.
    const body: unknown = await request.json();
    const parsed = updateProjectSchema.safeParse(body);
    if (!parsed.success) return validationError(parsed.error.issues);
    // Check existence before updating so an unknown id returns 404 instead of a P2025 crash.
    const existing = await getProject(projectId);
    if (!existing) return notFound("Project");
    const project = await updateProject(projectId, parsed.data);
    return ok(project);
  } catch (err) {
    return serverError(err);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> },
) {
  try {
    const { projectId } = await params;
    // TODO: requireAuth() — verify caller is OWNER or ADMIN of project.organizationId.
    // Check existence before deleting so an unknown id returns 404 instead of a P2025 crash.
    const existing = await getProject(projectId);
    if (!existing) return notFound("Project");
    await deleteProject(projectId);
    return noContent();
  } catch (err) {
    return serverError(err);
  }
}

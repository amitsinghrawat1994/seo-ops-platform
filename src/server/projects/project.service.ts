import { prisma } from "@/lib/db/prisma";
import type {
  CreateProjectInput,
  UpdateProjectInput,
} from "@/lib/validation/project.schema";

export async function listProjects(organizationId: string) {
  return prisma.project.findMany({
    where: { organizationId },
    orderBy: { createdAt: "desc" },
  });
}

export async function getProject(projectId: string) {
  return prisma.project.findUnique({ where: { id: projectId } });
}

export async function createProject(input: CreateProjectInput) {
  return prisma.project.create({ data: input });
}

export async function updateProject(
  projectId: string,
  input: UpdateProjectInput,
) {
  return prisma.project.update({ where: { id: projectId }, data: input });
}

export async function deleteProject(projectId: string) {
  return prisma.project.delete({ where: { id: projectId } });
}

import { prisma } from "@/lib/db/prisma";
import { listProjects } from "@/server/projects/project.service";
import type { Project } from "@/types/api";
import { ProjectsPageClient } from "@/components/projects/projects-page-client";

async function getProjectsData(): Promise<{
    organizationId: string | null;
    projects: Project[];
}> {
    try {
        const org = await prisma.organization.findFirst({
            orderBy: { createdAt: "asc" },
        });
        if (!org) return { organizationId: null, projects: [] };

        const rows = await listProjects(org.id);
        return {
            organizationId: org.id,
            projects: rows.map((project) => ({
                ...project,
                createdAt: project.createdAt.toISOString(),
                updatedAt: project.updatedAt.toISOString(),
            })),
        };
    } catch {
        return { organizationId: null, projects: [] };
    }
}

export default async function ProjectsPage() {
    const { organizationId, projects } = await getProjectsData();

    return (
        <ProjectsPageClient
            organizationId={organizationId}
            initialProjects={projects}
        />
    );
}

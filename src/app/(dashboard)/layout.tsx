import { Suspense } from "react";
import { Bell, BriefcaseBusiness, PanelLeft, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SidebarNav } from "@/components/app-shell/sidebar-nav";
import { ProjectSwitcher } from "@/components/app-shell/project-switcher";
import { prisma } from "@/lib/db/prisma";
import { listProjects } from "@/server/projects/project.service";
import type { Project } from "@/types/api";

async function getProjects(): Promise<Project[]> {
    try {
        // TODO: replace with requireAuth() — use ctx.organizationId from session.
        const org = await prisma.organization.findFirst({ orderBy: { createdAt: "asc" } });
        if (!org) return [];
        const rows = await listProjects(org.id);
        // Serialise Dates to strings so the client component receives plain JSON.
        return rows.map((p) => ({
            ...p,
            createdAt: p.createdAt.toISOString(),
            updatedAt: p.updatedAt.toISOString(),
        }));
    } catch {
        return [];
    }
}

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const projects = await getProjects();

    return (
        <div className="grid min-h-screen md:grid-cols-[248px_1fr]">
            {/* Sidebar */}
            <aside className="hidden border-r border-border/80 bg-sidebar md:flex md:flex-col">
                <div className="border-b border-border/80 px-4 py-3">
                    <div className="flex items-center gap-2">
                        <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary/90 text-primary-foreground">
                            <BriefcaseBusiness className="size-4" />
                        </span>
                        <div>
                            <p className="text-sm font-semibold tracking-tight">SEO Ops</p>
                            <p className="text-xs text-muted-foreground">Production Workspace</p>
                        </div>
                    </div>
                </div>

                <SidebarNav />

                <div className="border-t border-border/80 p-3">
                    <div className="rounded-lg border border-border/80 bg-background p-3">
                        <p className="text-xs font-semibold tracking-tight">Crawler Queue</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            2 jobs running · 14 pending
                        </p>
                    </div>
                </div>
            </aside>

            {/* Main column */}
            <div className="flex min-h-screen flex-col">
                <header className="sticky top-0 z-30 border-b border-border/80 bg-background/95 px-3 py-2 backdrop-blur supports-[backdrop-filter]:bg-background/70 sm:px-4">
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" className="md:hidden">
                            <PanelLeft className="size-4" />
                            <span className="sr-only">Toggle sidebar</span>
                        </Button>

                        <div className="flex min-w-0 items-center gap-2">
                            {/* ProjectSwitcher uses useSearchParams — must be in a Suspense boundary */}
                            <Suspense
                                fallback={
                                    <div className="h-8 sm:min-w-[220px] flex items-center px-2 rounded-md border border-border/80">
                                        <Skeleton className="h-3 w-32" />
                                    </div>
                                }
                            >
                                <ProjectSwitcher projects={projects} />
                            </Suspense>
                            <Badge variant="outline" className="hidden sm:inline-flex">
                                Team Plan
                            </Badge>
                        </div>

                        <div className="ml-auto flex items-center gap-1">
                            <Button size="icon-sm" variant="ghost" aria-label="Search">
                                <Search className="size-4" />
                            </Button>
                            <Button size="icon-sm" variant="ghost" aria-label="Notifications">
                                <Bell className="size-4" />
                            </Button>
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-3 sm:p-4">{children}</main>
            </div>
        </div>
    );
}


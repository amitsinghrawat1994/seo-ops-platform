"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { Globe, Plus } from "lucide-react";

import { apiFetch, ApiError } from "@/lib/api-client";
import type { Project } from "@/types/api";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

type ProjectsPageClientProps = {
    organizationId: string | null;
    initialProjects: Project[];
};

export function ProjectsPageClient({
    organizationId,
    initialProjects,
}: ProjectsPageClientProps) {
    const [projects, setProjects] = useState<Project[]>(initialProjects);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [name, setName] = useState("");
    const [domain, setDomain] = useState("");

    const refreshProjects = useCallback(async () => {
        if (!organizationId) return;
        const rows = await apiFetch<Project[]>(
            `/api/projects?organizationId=${organizationId}`,
        );
        setProjects(rows);
    }, [organizationId]);

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!organizationId) {
            setError("Cannot create a project because no organization was found.");
            return;
        }

        setError(null);
        setIsSubmitting(true);
        try {
            await apiFetch<Project>("/api/projects", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: name.trim(),
                    domain: domain.trim(),
                    organizationId,
                }),
            });
            await refreshProjects();
            setName("");
            setDomain("");
            setIsCreateOpen(false);
        } catch (err) {
            const message =
                err instanceof ApiError
                    ? err.message
                    : err instanceof Error
                        ? err.message
                        : "Failed to create project.";
            setError(message);
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">Projects</h1>
                    <p className="text-sm text-muted-foreground">
                        Manage projects and switch dashboard context quickly.
                    </p>
                </div>

                <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                    <DialogTrigger asChild>
                        <Button className="gap-2" disabled={!organizationId}>
                            <Plus className="size-4" />
                            Create Project
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create Project</DialogTitle>
                            <DialogDescription>
                                Add a project domain to start crawls and SEO analysis.
                            </DialogDescription>
                        </DialogHeader>

                        <form className="space-y-3" onSubmit={onSubmit}>
                            <div className="space-y-1">
                                <label htmlFor="project-name" className="text-xs font-medium">
                                    Project name
                                </label>
                                <Input
                                    id="project-name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Acme Corporate Site"
                                    required
                                />
                            </div>
                            <div className="space-y-1">
                                <label htmlFor="project-domain" className="text-xs font-medium">
                                    Domain URL
                                </label>
                                <Input
                                    id="project-domain"
                                    value={domain}
                                    onChange={(e) => setDomain(e.target.value)}
                                    placeholder="https://www.example.com"
                                    required
                                />
                            </div>
                            {error && (
                                <p className="rounded-md border border-destructive/30 bg-destructive/10 px-2 py-1 text-xs text-destructive">
                                    {error}
                                </p>
                            )}
                            <DialogFooter>
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? "Creating..." : "Create project"}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {!organizationId && (
                <EmptyState
                    title="No organization found"
                    description="Create an organization first, then add projects."
                />
            )}

            {projects.length === 0 && organizationId && (
                <EmptyState
                    title="No projects yet"
                    description="Create your first project to start running site audits."
                />
            )}

            {projects.length > 0 && (
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {projects.map((project) => (
                        <Card key={project.id} size="sm">
                            <CardHeader className="border-b">
                                <CardTitle className="text-sm">{project.name}</CardTitle>
                                <CardDescription className="truncate">
                                    {project.domain}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="flex items-center justify-between">
                                <Badge variant="outline" className="gap-1 text-xs">
                                    <Globe className="size-3" />
                                    Active project
                                </Badge>
                                <Button asChild size="sm" variant="outline">
                                    <Link href={`/?projectId=${project.id}`}>Open Dashboard</Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}

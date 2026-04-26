"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle } from "lucide-react";

import { apiFetch, ApiError } from "@/lib/api-client";
import type { Crawl, PaginatedResult, SeoIssue } from "@/types/api";
import { EmptyState } from "@/components/dashboard/empty-state";
import { IssuesTable } from "@/components/tables/issues-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type IssuesState =
    | { status: "loading"; forProjectId: null }
    | { status: "error"; forProjectId: string; message: string }
    | { status: "success"; forProjectId: string; crawl: Crawl | null; issues: SeoIssue[] };

function IssuesLoading() {
    return (
        <Card>
            <CardHeader className="pb-3">
                <Skeleton className="h-4 w-52" />
            </CardHeader>
            <CardContent>
                <Skeleton className="h-64 w-full" />
            </CardContent>
        </Card>
    );
}

export default function IssuesPage() {
    const searchParams = useSearchParams();
    const projectId = searchParams.get("projectId");
    const requestedCrawlId = searchParams.get("crawlId");

    const [state, setState] = useState<IssuesState>({
        status: "loading",
        forProjectId: null,
    });
    const [reloadToken, setReloadToken] = useState(0);

    useEffect(() => {
        if (!projectId) return;

        let cancelled = false;

        (async () => {
            try {
                const crawls = await apiFetch<Crawl[]>(`/api/projects/${projectId}/crawls`);
                if (crawls.length === 0) {
                    if (!cancelled) {
                        setState({ status: "success", forProjectId: projectId, crawl: null, issues: [] });
                    }
                    return;
                }

                const crawl = crawls.find((item) => item.id === requestedCrawlId) ?? crawls[0];
                const result = await apiFetch<PaginatedResult<SeoIssue>>(
                    `/api/crawls/${crawl.id}/issues?limit=100`,
                );

                if (!cancelled) {
                    setState({
                        status: "success",
                        forProjectId: projectId,
                        crawl,
                        issues: result.items,
                    });
                }
            } catch (err) {
                if (!cancelled) {
                    const message =
                        err instanceof ApiError
                            ? err.message
                            : err instanceof Error
                                ? err.message
                                : "Failed to load issues.";
                    setState({ status: "error", forProjectId: projectId, message });
                }
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [projectId, requestedCrawlId, reloadToken]);

    function refresh() {
        setState({ status: "loading", forProjectId: null });
        setReloadToken((n) => n + 1);
    }

    if (!projectId) {
        return (
            <EmptyState
                title="No project selected"
                description="Select a project to view SEO issues."
            />
        );
    }

    const isStale = state.forProjectId !== projectId;

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">SEO Issues</h1>
                    <p className="text-sm text-muted-foreground">
                        Issues found in the selected crawl.
                    </p>
                </div>
                <button
                    type="button"
                    className="text-sm text-muted-foreground underline-offset-4 hover:underline"
                    onClick={refresh}
                >
                    Refresh
                </button>
            </div>

            {isStale && <IssuesLoading />}

            {!isStale && state.status === "error" && (
                <div className="space-y-3">
                    <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                        {state.message}
                    </div>
                    <IssuesLoading />
                </div>
            )}

            {!isStale && state.status === "success" && !state.crawl && (
                <EmptyState
                    title="No crawls yet"
                    description="Run a site audit first to detect SEO issues."
                />
            )}

            {!isStale && state.status === "success" && state.crawl && (
                <Card>
                    <CardHeader className="flex flex-row items-center gap-2 pb-3">
                        <AlertTriangle className="size-4 text-muted-foreground" />
                        <CardTitle className="text-sm font-semibold">
                            {state.issues.length} issues · Crawl {new Date(state.crawl.createdAt).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                            })}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <IssuesTable issues={state.issues} />
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FileSearch } from "lucide-react";

import { apiFetch, ApiError } from "@/lib/api-client";
import type { Crawl, CrawledPage, PaginatedResult } from "@/types/api";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PagesTable } from "@/components/tables/pages-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type PagesState =
    | { status: "loading"; forProjectId: null }
    | { status: "error"; forProjectId: string; message: string }
    | { status: "success"; forProjectId: string; crawl: Crawl | null; pages: CrawledPage[] };

function PagesLoading() {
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

export default function PagesPage() {
    const searchParams = useSearchParams();
    const projectId = searchParams.get("projectId");
    const requestedCrawlId = searchParams.get("crawlId");

    const [state, setState] = useState<PagesState>({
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
                        setState({ status: "success", forProjectId: projectId, crawl: null, pages: [] });
                    }
                    return;
                }

                const crawl = crawls.find((item) => item.id === requestedCrawlId) ?? crawls[0];
                const result = await apiFetch<PaginatedResult<CrawledPage>>(
                    `/api/crawls/${crawl.id}/pages?limit=100`,
                );

                if (!cancelled) {
                    setState({
                        status: "success",
                        forProjectId: projectId,
                        crawl,
                        pages: result.items,
                    });
                }
            } catch (err) {
                if (!cancelled) {
                    const message =
                        err instanceof ApiError
                            ? err.message
                            : err instanceof Error
                                ? err.message
                                : "Failed to load pages.";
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
                description="Select a project to see crawled pages."
            />
        );
    }

    const isStale = state.forProjectId !== projectId;

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">Crawled Pages</h1>
                    <p className="text-sm text-muted-foreground">
                        Pages discovered in the selected crawl.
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

            {isStale && <PagesLoading />}

            {!isStale && state.status === "error" && (
                <div className="space-y-3">
                    <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                        {state.message}
                    </div>
                    <PagesLoading />
                </div>
            )}

            {!isStale && state.status === "success" && !state.crawl && (
                <EmptyState
                    title="No crawls yet"
                    description="Run a site audit first to populate the pages table."
                />
            )}

            {!isStale && state.status === "success" && state.crawl && (
                <Card>
                    <CardHeader className="flex flex-row items-center gap-2 pb-3">
                        <FileSearch className="size-4 text-muted-foreground" />
                        <CardTitle className="text-sm font-semibold">
                            {state.pages.length} pages · Crawl {new Date(state.crawl.createdAt).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                            })}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <PagesTable pages={state.pages} />
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

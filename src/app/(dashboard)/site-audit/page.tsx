"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Clock, Layers, Play, RefreshCw } from "lucide-react";

import { apiFetch, ApiError } from "@/lib/api-client";
import type { Crawl } from "@/types/api";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type CrawlState =
    | { status: "loading"; forProjectId: null }
    | { status: "error"; forProjectId: string; message: string }
    | { status: "success"; forProjectId: string; crawls: Crawl[] };

const statusVariant: Record<Crawl["status"], "default" | "secondary" | "destructive" | "outline"> = {
    COMPLETED: "default",
    RUNNING: "secondary",
    PENDING: "outline",
    FAILED: "destructive",
};

function formatDurationMinutes(crawl: Crawl): string {
    if (!crawl.startedAt || !crawl.completedAt) return "—";
    const ms = new Date(crawl.completedAt).getTime() - new Date(crawl.startedAt).getTime();
    if (Number.isNaN(ms) || ms <= 0) return "—";
    const minutes = Math.round(ms / 60_000);
    return `${minutes} min`;
}

function formatDate(iso: string | null): string {
    if (!iso) return "—";
    return new Date(iso).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function SiteAuditLoading() {
    return (
        <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
                {Array.from({ length: 3 }).map((_, index) => (
                    <Card key={index}>
                        <CardHeader className="pb-1">
                            <Skeleton className="h-3 w-20" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-8 w-24" />
                            <Skeleton className="mt-2 h-3 w-32" />
                        </CardContent>
                    </Card>
                ))}
            </div>
            <Card>
                <CardHeader>
                    <Skeleton className="h-4 w-32" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-48 w-full" />
                </CardContent>
            </Card>
        </div>
    );
}

export default function SiteAuditPage() {
    const searchParams = useSearchParams();
    const projectId = searchParams.get("projectId");

    const [crawlState, setCrawlState] = useState<CrawlState>({
        status: "loading",
        forProjectId: null,
    });
    const [reloadToken, setReloadToken] = useState(0);
    const [isCreating, setIsCreating] = useState(false);

    useEffect(() => {
        if (!projectId) return;

        let cancelled = false;

        apiFetch<Crawl[]>(`/api/projects/${projectId}/crawls`)
            .then((crawls) => {
                if (!cancelled) {
                    setCrawlState({ status: "success", forProjectId: projectId, crawls });
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    const message =
                        err instanceof ApiError
                            ? err.message
                            : err instanceof Error
                                ? err.message
                                : "Failed to load crawl history.";
                    setCrawlState({ status: "error", forProjectId: projectId, message });
                }
            });

        return () => {
            cancelled = true;
        };
    }, [projectId, reloadToken]);

    async function runAudit() {
        if (!projectId) return;
        setIsCreating(true);
        try {
            await apiFetch<Crawl>(`/api/projects/${projectId}/crawls`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ maxDepth: 3, maxPages: 1000 }),
            });
            setCrawlState({ status: "loading", forProjectId: null });
            setReloadToken((n) => n + 1);
        } catch (err) {
            const message =
                err instanceof ApiError
                    ? err.message
                    : err instanceof Error
                        ? err.message
                        : "Failed to create audit.";
            setCrawlState({ status: "error", forProjectId: projectId, message });
        } finally {
            setIsCreating(false);
        }
    }

    function refresh() {
        setCrawlState({ status: "loading", forProjectId: null });
        setReloadToken((n) => n + 1);
    }

    if (!projectId) {
        return (
            <EmptyState
                title="No project selected"
                description="Select a project from the switcher above to view Site Audit data."
            />
        );
    }

    const isStale = crawlState.forProjectId !== projectId;

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">Site Audit</h1>
                    <p className="text-sm text-muted-foreground">
                        Crawl your site to discover SEO issues and track progress over time.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" className="gap-2" onClick={refresh}>
                        <RefreshCw className="size-4" />
                        Refresh
                    </Button>
                    <Button className="gap-2" onClick={runAudit} disabled={isCreating}>
                        <Play className="size-4" />
                        {isCreating ? "Starting..." : "Run New Audit"}
                    </Button>
                </div>
            </div>

            {isStale && <SiteAuditLoading />}

            {!isStale && crawlState.status === "error" && (
                <div className="space-y-3">
                    <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                        {crawlState.message}
                    </div>
                    <SiteAuditLoading />
                </div>
            )}

            {!isStale && crawlState.status === "success" && (
                <>
                    {crawlState.crawls.length === 0 ? (
                        <EmptyState
                            title="No crawls yet"
                            description="Run your first site audit to populate crawl history."
                        />
                    ) : (
                        <>
                            <div className="grid gap-3 sm:grid-cols-3">
                                <Card>
                                    <CardHeader className="pb-1">
                                        <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                            Last Crawl
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-2xl font-bold">
                                            {new Date(crawlState.crawls[0].createdAt).toLocaleDateString("en-US", {
                                                month: "short",
                                                day: "numeric",
                                            })}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {formatDurationMinutes(crawlState.crawls[0])}
                                        </p>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader className="pb-1">
                                        <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                            Pages Crawled
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-2xl font-bold">
                                            {crawlState.crawls[0].pageCount.toLocaleString()}
                                        </p>
                                        <p className="text-xs text-muted-foreground">latest crawl</p>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader className="pb-1">
                                        <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                            Issues Found
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-2xl font-bold">
                                            {crawlState.crawls[0].errorCount.toLocaleString()}
                                        </p>
                                        <p className="text-xs text-muted-foreground">latest crawl</p>
                                    </CardContent>
                                </Card>
                            </div>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between pb-3">
                                    <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                                        <Layers className="size-4 text-muted-foreground" />
                                        Crawl History
                                    </CardTitle>
                                    <div className="flex items-center gap-2">
                                        <Button asChild size="sm" variant="outline">
                                            <Link href={`/site-audit/pages?projectId=${projectId}`}>
                                                Pages
                                            </Link>
                                        </Button>
                                        <Button asChild size="sm" variant="outline">
                                            <Link href={`/site-audit/issues?projectId=${projectId}`}>
                                                Issues
                                            </Link>
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-0">
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-sm">
                                            <thead>
                                                <tr className="border-b border-border/80 bg-muted/30">
                                                    <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">
                                                        Status
                                                    </th>
                                                    <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">
                                                        Started
                                                    </th>
                                                    <th className="px-4 py-2.5 text-right text-xs font-medium text-muted-foreground">
                                                        Pages
                                                    </th>
                                                    <th className="px-4 py-2.5 text-right text-xs font-medium text-muted-foreground">
                                                        Issues
                                                    </th>
                                                    <th className="px-4 py-2.5 text-right text-xs font-medium text-muted-foreground">
                                                        Duration
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {crawlState.crawls.map((crawl) => (
                                                    <tr
                                                        key={crawl.id}
                                                        className="border-b border-border/50 transition-colors hover:bg-muted/20 last:border-0"
                                                    >
                                                        <td className="px-4 py-3">
                                                            <Badge variant={statusVariant[crawl.status]} className="text-xs">
                                                                {crawl.status}
                                                            </Badge>
                                                        </td>
                                                        <td className="px-4 py-3 text-muted-foreground">
                                                            <span className="flex items-center gap-1.5">
                                                                <Clock className="size-3.5 shrink-0" />
                                                                {formatDate(crawl.startedAt ?? crawl.createdAt)}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 text-right tabular-nums">
                                                            {crawl.pageCount.toLocaleString()}
                                                        </td>
                                                        <td className="px-4 py-3 text-right tabular-nums">
                                                            {crawl.errorCount.toLocaleString()}
                                                        </td>
                                                        <td className="px-4 py-3 text-right text-muted-foreground tabular-nums">
                                                            {formatDurationMinutes(crawl)}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </CardContent>
                            </Card>
                        </>
                    )}
                </>
            )}
        </div>
    );
}

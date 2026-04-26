"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, RefreshCw, ScanSearch, Sparkles } from "lucide-react";

import { apiFetch, ApiError } from "@/lib/api-client";
import type {
    Crawl,
    CrawlTrendPoint,
    PaginatedResult,
    Recommendation,
    Report,
    SeoIssue,
    SeverityPoint,
} from "@/types/api";

import { AuditTrendChart } from "@/components/dashboard/audit-trend-chart";
import { EmptyState } from "@/components/dashboard/empty-state";
import { HealthScoreRing } from "@/components/dashboard/health-score-ring";
import { MetricCard } from "@/components/dashboard/metric-card";
import { RecommendationCard } from "@/components/dashboard/recommendation-card";
import { SeverityBadge } from "@/components/dashboard/severity-badge";
import { SeverityBreakdownChart } from "@/components/dashboard/severity-breakdown-chart";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// ─── Types ────────────────────────────────────────────────────────────────────

type DashboardData = {
    latestCrawl: Crawl | null;
    healthScore: number | null;
    severityBreakdown: SeverityPoint[];
    crawlTrend: CrawlTrendPoint[];
    topRecommendations: Recommendation[];
    issueTotal: number;
    criticalCount: number;
    highCount: number;
};

// forProjectId tracks which project the current result belongs to.
// Displaying a stale result while the next fetch is in flight shows a loading
// skeleton instead of the previous project's data.
type FetchState =
    | { status: "loading"; forProjectId: null }
    | { status: "success"; forProjectId: string; data: DashboardData }
    | { status: "error"; forProjectId: string; message: string };

// ─── Data loading ─────────────────────────────────────────────────────────────

const SEVERITY_ORDER: SeverityPoint["severity"][] = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];

async function loadDashboardData(projectId: string): Promise<DashboardData> {
    // Crawls — sorted newest first by the service
    const crawls = await apiFetch<Crawl[]>(`/api/projects/${projectId}/crawls`);
    const latestCrawl = crawls[0] ?? null;

    // Fetch recommendations and reports in parallel; issues only if there's a crawl
    const [recommendations, reports, issuesResult] = await Promise.all([
        apiFetch<Recommendation[]>(`/api/projects/${projectId}/recommendations`),
        apiFetch<Report[]>(`/api/projects/${projectId}/reports`),
        latestCrawl
            ? apiFetch<PaginatedResult<SeoIssue>>(
                `/api/crawls/${latestCrawl.id}/issues?limit=100`,
            )
            : Promise.resolve<PaginatedResult<SeoIssue>>({
                items: [],
                total: 0,
                page: 1,
                limit: 100,
            }),
    ]);

    const issues = issuesResult.items;

    // Aggregate severity counts
    const severityBreakdown: SeverityPoint[] = SEVERITY_ORDER.map((sev) => ({
        severity: sev,
        count: issues.filter((i) => i.severity === sev).length,
    })).filter((s) => s.count > 0);

    // Crawl trend: most-recent 7 crawls, oldest first, real page counts
    const crawlTrend: CrawlTrendPoint[] = crawls
        .slice(0, 7)
        .reverse()
        .map((c) => ({
            date: new Date(c.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
            }),
            pagesCrawled: c.pageCount,
        }));

    const latestReport: Report | null = reports[0] ?? null;

    return {
        latestCrawl,
        healthScore: latestReport?.healthScore ?? null,
        severityBreakdown,
        crawlTrend,
        topRecommendations: recommendations.slice(0, 4),
        issueTotal: issues.length,
        criticalCount: issues.filter((i) => i.severity === "CRITICAL").length,
        highCount: issues.filter((i) => i.severity === "HIGH").length,
    };
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function DashboardLoadingSkeleton() {
    return (
        <div className="grid gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
            <section className="space-y-3">
                <Card size="sm" className="gap-3">
                    <CardHeader className="border-b">
                        <Skeleton className="h-4 w-56" />
                        <Skeleton className="h-3 w-80" />
                    </CardHeader>
                    <CardContent className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div
                                key={i}
                                className="rounded-md border border-border/80 bg-muted/30 p-2.5"
                            >
                                <Skeleton className="h-3 w-24" />
                                <Skeleton className="mt-2 h-6 w-16" />
                            </div>
                        ))}
                    </CardContent>
                </Card>
                <Card size="sm">
                    <CardHeader className="border-b">
                        <Skeleton className="h-4 w-28" />
                    </CardHeader>
                    <CardContent>
                        <Skeleton className="h-52 w-full" />
                    </CardContent>
                </Card>
                <Card size="sm">
                    <CardHeader className="border-b">
                        <Skeleton className="h-4 w-40" />
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <Skeleton key={i} className="h-14 w-full" />
                        ))}
                    </CardContent>
                </Card>
            </section>
            <aside className="space-y-3">
                <Card size="sm">
                    <CardHeader className="border-b">
                        <Skeleton className="h-4 w-28" />
                    </CardHeader>
                    <CardContent className="grid gap-2">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <Skeleton key={i} className="h-8 w-full" />
                        ))}
                    </CardContent>
                </Card>
                <Card size="sm">
                    <CardHeader className="border-b">
                        <Skeleton className="h-4 w-36" />
                    </CardHeader>
                    <CardContent>
                        <Skeleton className="h-52 w-full" />
                        <div className="mt-3 space-y-2">
                            {Array.from({ length: 4 }).map((_, i) => (
                                <Skeleton key={i} className="h-10 w-full" />
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </aside>
        </div>
    );
}

// ─── Error banner ─────────────────────────────────────────────────────────────

function ErrorBanner({
    message,
    onRetry,
}: {
    message: string;
    onRetry: () => void;
}) {
    return (
        <div className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <div className="flex-1">
                <p className="font-medium">Failed to load dashboard data</p>
                <p className="mt-0.5 text-xs opacity-80">{message}</p>
            </div>
            <Button variant="outline" size="sm" onClick={onRetry} className="shrink-0">
                Retry
            </Button>
        </div>
    );
}

// ─── Crawl summary strip ──────────────────────────────────────────────────────

function CrawlSummaryStrip({ crawl }: { crawl: Crawl }) {
    const statusColors: Record<Crawl["status"], string> = {
        COMPLETED: "text-emerald-600",
        RUNNING: "text-blue-600",
        PENDING: "text-muted-foreground",
        FAILED: "text-destructive",
    };

    const duration =
        crawl.startedAt && crawl.completedAt
            ? Math.round(
                (new Date(crawl.completedAt).getTime() -
                    new Date(crawl.startedAt).getTime()) /
                60_000,
            )
            : null;

    return (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md border border-border/80 bg-muted/20 px-3 py-2 text-xs">
            <span className="font-medium">Latest crawl</span>
            <span className={statusColors[crawl.status]}>{crawl.status}</span>
            <span className="text-muted-foreground">
                {crawl.pageCount.toLocaleString()} pages crawled
            </span>
            {crawl.errorCount > 0 && (
                <span className="text-destructive">{crawl.errorCount} errors</span>
            )}
            {duration !== null && (
                <span className="text-muted-foreground">{duration} min</span>
            )}
            {crawl.completedAt && (
                <span className="ml-auto text-muted-foreground">
                    {new Date(crawl.completedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                    })}
                </span>
            )}
        </div>
    );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function OverviewDashboard() {
    const searchParams = useSearchParams();
    const projectId = searchParams.get("projectId");

    const [fetchState, setFetchState] = useState<FetchState>({
        status: "loading",
        forProjectId: null,
    });
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        if (!projectId) return;

        let cancelled = false;

        loadDashboardData(projectId)
            .then((data) => {
                if (!cancelled)
                    setFetchState({ status: "success", forProjectId: projectId, data });
            })
            .catch((err) => {
                if (!cancelled) {
                    const message =
                        err instanceof ApiError
                            ? err.message
                            : err instanceof Error
                                ? err.message
                                : "An unexpected error occurred.";
                    setFetchState({ status: "error", forProjectId: projectId, message });
                }
            });

        return () => {
            cancelled = true;
        };
    }, [projectId, retryCount]);

    // Derive the display state:
    // • No projectId → prompt to select a project
    // • Result belongs to a different project (stale) → show loading skeleton
    const isStale = projectId !== null && fetchState.forProjectId !== projectId;

    // ── No project selected ──────────────────────────────────────────────────
    if (!projectId) {
        return (
            <EmptyState
                title="No project selected"
                description="Select a project from the switcher above to load the dashboard."
            />
        );
    }

    // ── Loading / Stale ──────────────────────────────────────────────────────
    if (isStale || fetchState.status === "loading") {
        return <DashboardLoadingSkeleton />;
    }

    // ── Error ────────────────────────────────────────────────────────────────
    if (fetchState.status === "error") {
        return (
            <div className="space-y-4">
                <ErrorBanner
                    message={fetchState.message}
                    onRetry={() => setRetryCount((c) => c + 1)}
                />
                <DashboardLoadingSkeleton />
            </div>
        );
    }

    // ── Success ──────────────────────────────────────────────────────────────
    const { data } = fetchState;
    const totalSeverityCount = data.severityBreakdown.reduce((s, i) => s + i.count, 0);
    const hasRecommendations = data.topRecommendations.length > 0;
    const hasTrend = data.crawlTrend.length > 0;

    return (
        <div className="space-y-3">
            {/* Crawl summary strip */}
            {data.latestCrawl && <CrawlSummaryStrip crawl={data.latestCrawl} />}

            <div className="grid gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
                <section className="space-y-3">
                    {/* KPI cards */}
                    <Card size="sm" className="gap-3">
                        <CardHeader className="border-b">
                            <CardTitle className="text-sm">SEO Operations Command Center</CardTitle>
                            <CardDescription>
                                Manage crawl jobs, issue backlog, and AI recommendations from one view.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                            <MetricCard
                                title="SEO Health Score"
                                value={
                                    data.healthScore !== null ? (
                                        <div className="flex items-center gap-2">
                                            <HealthScoreRing score={data.healthScore} size={54} />
                                            <div>
                                                <p className="text-lg font-semibold">
                                                    {data.healthScore}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    /100
                                                </p>
                                            </div>
                                        </div>
                                    ) : (
                                        <span className="text-muted-foreground">—</span>
                                    )
                                }
                            />
                            <MetricCard
                                title="Pages Crawled"
                                value={
                                    data.latestCrawl
                                        ? data.latestCrawl.pageCount.toLocaleString()
                                        : "—"
                                }
                                subtitle={
                                    data.latestCrawl ? "latest crawl" : "no crawl yet"
                                }
                            />
                            <MetricCard
                                title="Critical Issues"
                                value={data.criticalCount}
                                subtitle={`${data.issueTotal} total issues`}
                            />
                            <MetricCard
                                title="High Issues"
                                value={data.highCount}
                                subtitle={`${data.issueTotal} total issues`}
                            />
                        </CardContent>
                    </Card>

                    {/* Crawl trend */}
                    <Card size="sm">
                        <CardHeader className="border-b">
                            <CardTitle className="text-sm">Crawl History</CardTitle>
                            <CardDescription>
                                Pages crawled per audit run (most recent 7).
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {hasTrend ? (
                                <AuditTrendChart data={data.crawlTrend} />
                            ) : (
                                <EmptyState
                                    title="No crawls yet"
                                    description="Run a site audit to see crawl history here."
                                />
                            )}
                        </CardContent>
                    </Card>

                    {/* Top recommendations */}
                    <Card size="sm">
                        <CardHeader className="border-b">
                            <CardTitle className="text-sm">Top Recommendations</CardTitle>
                            <CardDescription>
                                Priority recommendations generated from latest crawl results.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            {hasRecommendations ? (
                                data.topRecommendations.map((item) => (
                                    <RecommendationCard key={item.id} item={item} />
                                ))
                            ) : (
                                <EmptyState
                                    title="No recommendations yet"
                                    description="Run a new audit to generate AI-driven optimization recommendations."
                                />
                            )}
                        </CardContent>
                    </Card>
                </section>

                <aside className="space-y-3">
                    {/* Quick actions */}
                    <Card size="sm">
                        <CardHeader className="border-b">
                            <CardTitle className="text-sm">Quick Actions</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-2">
                            <Button variant="outline" size="sm" className="justify-start">
                                <ScanSearch className="size-4" />
                                Run New Site Audit
                            </Button>
                            <Button variant="outline" size="sm" className="justify-start">
                                <Sparkles className="size-4" />
                                Generate AI Recommendations
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                className="justify-start"
                                onClick={() => setRetryCount((c) => c + 1)}
                            >
                                <RefreshCw className="size-4" />
                                Refresh Dashboard
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Severity breakdown */}
                    <Card size="sm">
                        <CardHeader className="border-b">
                            <CardTitle className="text-sm">Severity Breakdown</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-xs">
                            {totalSeverityCount > 0 ? (
                                <>
                                    <SeverityBreakdownChart data={data.severityBreakdown} />
                                    {data.severityBreakdown.map((item) => {
                                        const pct = Math.round(
                                            (item.count / totalSeverityCount) * 100,
                                        );
                                        return (
                                            <div
                                                key={item.severity}
                                                className="rounded-md border border-border/80 p-2.5"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <SeverityBadge severity={item.severity} />
                                                    <p className="text-muted-foreground">
                                                        {item.count} ({pct}%)
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </>
                            ) : (
                                <EmptyState
                                    title="No issues found"
                                    description="This project has no issues from the latest crawl."
                                />
                            )}
                        </CardContent>
                    </Card>
                </aside>
            </div>
        </div>
    );
}

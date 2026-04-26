"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";

import { apiFetch, ApiError } from "@/lib/api-client";
import type { Recommendation } from "@/types/api";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

type RecommendationState =
    | { status: "loading"; forProjectId: null }
    | { status: "error"; forProjectId: string; message: string }
    | { status: "success"; forProjectId: string; recommendations: Recommendation[] };

const impactColor: Record<Recommendation["impact"], string> = {
    HIGH: "text-destructive",
    MEDIUM: "text-amber-600",
    LOW: "text-muted-foreground",
};

const statusVariant: Record<Recommendation["status"], "default" | "secondary" | "outline" | "destructive"> = {
    PENDING: "outline",
    IN_PROGRESS: "secondary",
    DONE: "default",
    DISMISSED: "destructive",
};

function RecommendationsLoading() {
    return (
        <div className="space-y-3">
            <Card>
                <CardContent className="pt-5">
                    <Skeleton className="h-4 w-36" />
                    <Skeleton className="mt-2 h-2 w-full" />
                </CardContent>
            </Card>
            {Array.from({ length: 4 }).map((_, index) => (
                <Card key={index}>
                    <CardContent className="pt-4">
                        <Skeleton className="h-4 w-2/3" />
                        <Skeleton className="mt-2 h-3 w-full" />
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}

export default function RecommendationsPage() {
    const searchParams = useSearchParams();
    const projectId = searchParams.get("projectId");

    const [state, setState] = useState<RecommendationState>({
        status: "loading",
        forProjectId: null,
    });
    const [reloadToken, setReloadToken] = useState(0);

    useEffect(() => {
        if (!projectId) return;

        let cancelled = false;

        apiFetch<Recommendation[]>(`/api/projects/${projectId}/recommendations`)
            .then((recommendations) => {
                if (!cancelled) {
                    setState({
                        status: "success",
                        forProjectId: projectId,
                        recommendations,
                    });
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    const message =
                        err instanceof ApiError
                            ? err.message
                            : err instanceof Error
                                ? err.message
                                : "Failed to load recommendations.";
                    setState({ status: "error", forProjectId: projectId, message });
                }
            });

        return () => {
            cancelled = true;
        };
    }, [projectId, reloadToken]);

    function refresh() {
        setState({ status: "loading", forProjectId: null });
        setReloadToken((n) => n + 1);
    }

    if (!projectId) {
        return (
            <EmptyState
                title="No project selected"
                description="Select a project to see recommendations."
            />
        );
    }

    const isStale = state.forProjectId !== projectId;

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">Recommendations</h1>
                    <p className="text-sm text-muted-foreground">
                        AI-assisted action items to improve your SEO health score.
                    </p>
                </div>
                <Button variant="outline" className="gap-2" onClick={refresh}>
                    <Sparkles className="size-4" />
                    Refresh Recommendations
                </Button>
            </div>

            {isStale && <RecommendationsLoading />}

            {!isStale && state.status === "error" && (
                <div className="space-y-3">
                    <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                        {state.message}
                    </div>
                    <RecommendationsLoading />
                </div>
            )}

            {!isStale && state.status === "success" && (
                <>
                    {state.recommendations.length === 0 ? (
                        <EmptyState
                            title="No recommendations yet"
                            description="Generate recommendations from a crawl to see them here."
                        />
                    ) : (
                        <>
                            <Card>
                                <CardContent className="pt-5">
                                    <div className="mb-2 flex items-center justify-between text-sm">
                                        <span className="font-medium">
                                            {
                                                state.recommendations.filter((r) => r.status === "DONE")
                                                    .length
                                            }{" "}
                                            of {state.recommendations.length} completed
                                        </span>
                                        <span className="text-muted-foreground">
                                            {Math.round(
                                                (state.recommendations.filter((r) => r.status === "DONE")
                                                    .length /
                                                    state.recommendations.length) *
                                                100,
                                            )}
                                            %
                                        </span>
                                    </div>
                                    <Progress
                                        value={Math.round(
                                            (state.recommendations.filter((r) => r.status === "DONE")
                                                .length /
                                                state.recommendations.length) *
                                            100,
                                        )}
                                        className="h-2"
                                    />
                                </CardContent>
                            </Card>

                            <div className="space-y-3">
                                {state.recommendations.map((rec) => (
                                    <Card
                                        key={rec.id}
                                        className={rec.status === "DONE" ? "opacity-60" : ""}
                                    >
                                        <CardHeader className="pb-2">
                                            <div className="flex flex-wrap items-start justify-between gap-2">
                                                <CardTitle className="text-sm font-semibold leading-snug">
                                                    {rec.title}
                                                </CardTitle>
                                                <div className="flex shrink-0 items-center gap-2">
                                                    <span
                                                        className={`text-xs font-semibold uppercase tracking-wide ${impactColor[rec.impact]}`}
                                                    >
                                                        {rec.impact}
                                                    </span>
                                                    <Badge variant={statusVariant[rec.status]} className="text-xs">
                                                        {rec.status.replace("_", " ")}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="pb-3">
                                            <p className="text-sm text-muted-foreground">
                                                {rec.description}
                                            </p>
                                            <div className="mt-3 flex items-center justify-between">
                                                <span className="text-xs text-muted-foreground">
                                                    {rec.affectedPages} page
                                                    {rec.affectedPages !== 1 ? "s" : ""} affected
                                                </span>
                                                {rec.status !== "DONE" && (
                                                    <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs">
                                                        View details
                                                        <ArrowRight className="size-3" />
                                                    </Button>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </>
                    )}
                </>
            )}
        </div>
    );
}

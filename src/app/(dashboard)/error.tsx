"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DashboardError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        // Log to an error reporting service when available
        console.error("[DashboardError]", error);
    }, [error]);

    return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-destructive/10">
                <AlertTriangle className="size-6 text-destructive" />
            </span>
            <div>
                <p className="text-base font-semibold">Something went wrong</p>
                <p className="mt-1 text-sm text-muted-foreground">
                    {error.message || "An unexpected error occurred loading the dashboard."}
                </p>
                {error.digest && (
                    <p className="mt-1 font-mono text-xs text-muted-foreground">
                        Error ID: {error.digest}
                    </p>
                )}
            </div>
            <Button variant="outline" size="sm" onClick={reset}>
                Try again
            </Button>
        </div>
    );
}

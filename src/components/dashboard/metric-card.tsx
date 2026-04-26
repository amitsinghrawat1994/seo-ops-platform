import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type MetricCardProps = {
    title: string;
    value: ReactNode;
    subtitle?: string;
    className?: string;
};

export function MetricCard({ title, value, subtitle, className }: MetricCardProps) {
    return (
        <div className={cn("rounded-md border border-border/80 bg-muted/30 p-2.5", className)}>
            <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{title}</p>
            <div className="mt-1 text-lg font-semibold">{value}</div>
            {subtitle ? <p className="text-xs text-muted-foreground">{subtitle}</p> : null}
        </div>
    );
}
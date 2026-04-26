import { SeverityBadge } from "@/components/dashboard/severity-badge";
import { type Recommendation } from "@/types/api";

type RecommendationCardProps = {
    item: Pick<Recommendation, "id" | "title" | "impact" | "affectedPages">;
};

export function RecommendationCard({ item }: RecommendationCardProps) {
    return (
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-md border border-border/80 p-2.5">
            <div className="min-w-0">
                <p className="truncate text-sm font-medium">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.affectedPages} pages affected</p>
            </div>
            <SeverityBadge severity={item.impact} />
        </div>
    );
}
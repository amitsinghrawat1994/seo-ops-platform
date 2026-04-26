import { Badge } from "@/components/ui/badge";
import type { SeoIssue, Recommendation } from "@/types/api";

export type Severity = SeoIssue["severity"] | Recommendation["impact"];

const labelMap: Record<Severity, string> = {
    CRITICAL: "Critical",
    HIGH: "High",
    MEDIUM: "Medium",
    LOW: "Low",
};

type SeverityBadgeProps = {
    severity: Severity;
};

export function SeverityBadge({ severity }: SeverityBadgeProps) {
    const label = labelMap[severity] ?? severity;

    if (severity === "CRITICAL") {
        return <Badge variant="destructive">{label}</Badge>;
    }

    if (severity === "HIGH") {
        return <Badge variant="secondary">{label}</Badge>;
    }

    return <Badge variant="outline">{label}</Badge>;
}
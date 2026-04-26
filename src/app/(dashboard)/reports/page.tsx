import { Download, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Report {
    id: string;
    title: string;
    crawlDate: string;
    healthScore: number;
    pageCount: number;
    issueCount: number;
}

const mockReports: Report[] = [
    { id: "rep1", title: "SEO Audit Report — Apr 26 2026", crawlDate: "2026-04-26", healthScore: 78, pageCount: 4180, issueCount: 42 },
    { id: "rep2", title: "SEO Audit Report — Apr 20 2026", crawlDate: "2026-04-20", healthScore: 74, pageCount: 3960, issueCount: 57 },
    { id: "rep3", title: "SEO Audit Report — Apr 13 2026", crawlDate: "2026-04-13", healthScore: 71, pageCount: 3720, issueCount: 63 },
];

function scoreBadge(score: number) {
    if (score >= 80) return <Badge variant="default">{score}</Badge>;
    if (score >= 60) return <Badge variant="secondary">{score}</Badge>;
    return <Badge variant="destructive">{score}</Badge>;
}

export default function ReportsPage() {
    return (
        <div className="space-y-4">
            <div>
                <h1 className="text-xl font-semibold tracking-tight">Reports</h1>
                <p className="text-sm text-muted-foreground">
                    Historical SEO audit reports generated after each crawl.
                </p>
            </div>

            <div className="space-y-3">
                {mockReports.map((report) => (
                    <Card key={report.id}>
                        <CardHeader className="pb-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <FileText className="size-4 text-muted-foreground" />
                                    <CardTitle className="text-sm font-semibold">{report.title}</CardTitle>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-muted-foreground">Health</span>
                                    {scoreBadge(report.healthScore)}
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="pb-3">
                            <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
                                <span>{new Date(report.crawlDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span>
                                <span>{report.pageCount.toLocaleString()} pages</span>
                                <span>{report.issueCount} issues</span>
                            </div>
                            <div className="mt-3 flex gap-2">
                                <Button variant="outline" size="sm" className="h-7 gap-1.5 text-xs">
                                    View Report
                                </Button>
                                <Button variant="ghost" size="sm" className="h-7 gap-1.5 text-xs">
                                    <Download className="size-3" />
                                    Export PDF
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}

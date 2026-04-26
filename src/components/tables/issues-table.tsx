"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/tables/data-table";
import { SeverityBadge } from "@/components/dashboard/severity-badge";
import type { SeoIssue } from "@/types/api";

const columns: ColumnDef<SeoIssue, unknown>[] = [
    {
        accessorKey: "severity",
        header: "Severity",
        cell: ({ row }) => <SeverityBadge severity={row.original.severity} />,
    },
    {
        accessorKey: "title",
        header: "Issue",
        cell: ({ row }) => (
            <span className="font-medium text-foreground">{row.original.title}</span>
        ),
    },
    {
        accessorKey: "pageId",
        header: "Page",
        cell: ({ row }) => (
            <span className="font-mono text-xs text-muted-foreground">{row.original.pageId ?? "—"}</span>
        ),
    },
    {
        accessorKey: "description",
        header: "Description",
        cell: ({ row }) => (
            <span className="text-xs text-muted-foreground">{row.original.description}</span>
        ),
    },
];

export function IssuesTable({ issues }: { issues: SeoIssue[] }) {
    return <DataTable columns={columns} data={issues} />;
}

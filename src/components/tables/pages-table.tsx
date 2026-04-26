"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/tables/data-table";
import type { CrawledPage } from "@/types/api";

function statusBadge(code: number | null) {
    if (code === null) return <Badge variant="outline" className="text-xs">—</Badge>;
    if (code >= 200 && code < 300) return <Badge variant="default" className="text-xs">{code}</Badge>;
    if (code >= 300 && code < 400) return <Badge variant="outline" className="text-xs">{code}</Badge>;
    return <Badge variant="destructive" className="text-xs">{code}</Badge>;
}

const columns: ColumnDef<CrawledPage, unknown>[] = [
    {
        accessorKey: "url",
        header: "URL",
        cell: ({ row }) => (
            <span className="font-mono text-xs text-foreground">{row.original.url}</span>
        ),
    },
    {
        accessorKey: "statusCode",
        header: "Status",
        cell: ({ row }) => statusBadge(row.original.statusCode),
    },
    {
        accessorKey: "title",
        header: "Title",
        cell: ({ row }) =>
            row.original.title ? (
                <span className="max-w-[280px] truncate block text-muted-foreground">
                    {row.original.title}
                </span>
            ) : (
                <span className="text-destructive text-xs italic">Missing</span>
            ),
    },
    {
        accessorKey: "wordCount",
        header: "Words",
        cell: ({ row }) => (
            <span className="tabular-nums text-muted-foreground">
                {row.original.wordCount !== null ? row.original.wordCount.toLocaleString() : "—"}
            </span>
        ),
    },
    {
        accessorKey: "internalLinks",
        header: "Links",
        cell: ({ row }) => (
            <span className="tabular-nums text-muted-foreground">{row.original.internalLinks}</span>
        ),
    },
    {
        accessorKey: "responseTimeMs",
        header: "Response (ms)",
        cell: ({ row }) => {
            const ms = row.original.responseTimeMs;
            if (ms === null) return <span className="tabular-nums text-muted-foreground">—</span>;
            return (
                <span
                    className={
                        ms > 350
                            ? "text-destructive tabular-nums font-medium"
                            : "tabular-nums text-muted-foreground"
                    }
                >
                    {ms}
                </span>
            );
        },
    },
];

export function PagesTable({ pages }: { pages: CrawledPage[] }) {
    return <DataTable columns={columns} data={pages} />;
}

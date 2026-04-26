"use client";

import {
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import { type CrawlTrendPoint } from "@/types/api";

type AuditTrendChartProps = {
    data: CrawlTrendPoint[];
};

export function AuditTrendChart({ data }: AuditTrendChartProps) {
    return (
        <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} width={36} />
                    <Tooltip
                        cursor={{ stroke: "var(--color-border)" }}
                        contentStyle={{
                            background: "var(--color-card)",
                            border: "1px solid var(--color-border)",
                            borderRadius: "10px",
                        }}
                    />
                    <Line
                        type="monotone"
                        dataKey="pagesCrawled"
                        stroke="var(--color-primary)"
                        strokeWidth={2}
                        dot={{ r: 2 }}
                        activeDot={{ r: 4 }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}
"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { type SeverityPoint } from "@/types/api";

type SeverityBreakdownChartProps = {
    data: SeverityPoint[];
};

const severityColorMap: Record<SeverityPoint["severity"], string> = {
    CRITICAL: "#ef4444",
    HIGH: "#f97316",
    MEDIUM: "#f59e0b",
    LOW: "#10b981",
};

export function SeverityBreakdownChart({ data }: SeverityBreakdownChartProps) {
    return (
        <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        dataKey="count"
                        nameKey="severity"
                        innerRadius={48}
                        outerRadius={72}
                        paddingAngle={2}
                    >
                        {data.map((entry) => (
                            <Cell key={entry.severity} fill={severityColorMap[entry.severity]} />
                        ))}
                    </Pie>
                    <Tooltip
                        contentStyle={{
                            background: "var(--color-card)",
                            border: "1px solid var(--color-border)",
                            borderRadius: "10px",
                        }}
                    />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}
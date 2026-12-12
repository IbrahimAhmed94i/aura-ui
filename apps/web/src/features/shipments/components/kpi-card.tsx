"use client";

import { Card } from "@aura/ui";

interface KpiCardProps {
  label: string;
  value: string;
  change: string;
  tone?: "positive" | "warning";
  trend: number[];
}

export function KpiCard({
  label,
  value,
  change,
  tone = "positive",
  trend,
}: KpiCardProps) {
  const min = Math.min(...trend);
  const range = Math.max(...trend) - min || 1;
  const points = trend
    .map((value, index) => {
      const x = (index / Math.max(trend.length - 1, 1)) * 100;
      const y = 28 - ((value - min) / range) * 24;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <Card className="overflow-hidden p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-ink" dir="ltr">
            {value}
          </p>
        </div>
        <div className="h-12 w-20" aria-hidden="true">
          <svg viewBox="0 0 100 32" className="h-full w-full" focusable="false">
            <polyline
              points={points}
              fill="none"
              stroke={tone === "warning" ? "var(--color-warning)" : "var(--color-success)"}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
      <p className={`mt-3 text-xs font-medium ${tone === "warning" ? "text-warning" : "text-success"}`}>
        {change}
      </p>
    </Card>
  );
}

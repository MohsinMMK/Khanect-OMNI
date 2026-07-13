import { useMemo, useState } from "react";

import {
  DashboardCardShell,
  DashboardInsetToolbar,
  dashboardChartBodyClass,
  dashboardControlClass,
} from "./DashboardCardShell";
import { DashboardEmptyState } from "./DashboardEmptyState";
import { DashboardSelect, optionsFromRecord } from "./DashboardSelect";

export interface DepartmentRevenueDatum {
  name: string;
  revenue: number;
}

export interface DepartmentRevenueCardProps {
  data: DepartmentRevenueDatum[];
  href?: string;
}

export type RevenuePeriodOption = "month" | "quarter" | "year";

/** Closed trigger + popup labels must match exactly (value → label). */
export const REVENUE_PERIOD_LABELS: Record<RevenuePeriodOption, string> = {
  month: "This Month",
  quarter: "This Quarter",
  year: "This Year",
};

export const REVENUE_PERIOD_OPTIONS = optionsFromRecord(REVENUE_PERIOD_LABELS);

const CIRCLE_COLORS = [
  "color-mix(in oklab, var(--primary) 15%, transparent)",
  "color-mix(in oklab, var(--primary) 30%, transparent)",
  "color-mix(in oklab, var(--primary) 50%, transparent)",
  "color-mix(in oklab, var(--primary) 70%, transparent)",
];

const PERIOD_MULTIPLIERS: Record<RevenuePeriodOption, number> = {
  month: 1,
  quarter: 3,
  year: 12,
};

export function formatRevenue(value: number): string {
  if (value % 1 === 0) return `₹${value}K`;
  return `₹${value.toFixed(1)}K`;
}

export function DepartmentRevenueCard({ data, href }: DepartmentRevenueCardProps) {
  const [period, setPeriod] = useState<RevenuePeriodOption>("month");

  const adjustedData = useMemo(() => {
    const multiplier = PERIOD_MULTIPLIERS[period];
    return data.map((item) => ({
      ...item,
      revenue: Math.round(item.revenue * multiplier * 10) / 10,
    }));
  }, [data, period]);

  const sorted = useMemo(() => {
    const sortedData = [...adjustedData].sort((a, b) => b.revenue - a.revenue);
    // Take top 4 for the bubble chart
    return sortedData.slice(0, 4);
  }, [adjustedData]);

  const hasRevenue = sorted.some((d) => d.revenue > 0);

  // Bubble chart geometry
  const cx = 130;
  const baseline = 210;
  const maxRadius = 100;
  const minRadius = 26;

  const circles = useMemo(() => {
    if (sorted.length === 0) return [];
    if (sorted.length === 1) {
      return [{ ...sorted[0], radius: maxRadius }];
    }
    const step = (maxRadius - minRadius) / (sorted.length - 1);
    return sorted.map((item, index) => ({
      ...item,
      radius: maxRadius - index * step,
    }));
  }, [sorted]);

  return (
    <DashboardCardShell
      title="Revenue by Dept."
      description="Department contribution for the selected period"
      href={href}
      contentClassName="gap-2 p-3"
    >
      <DashboardInsetToolbar>
        <DashboardSelect
          value={period}
          onValueChange={setPeriod}
          options={REVENUE_PERIOD_OPTIONS}
          aria-label="Revenue period"
        />
      </DashboardInsetToolbar>
      <div
        data-slot="dashboard-chart-body"
        className={`${dashboardControlClass} ${dashboardChartBodyClass} flex min-h-0`}
      >
        {sorted.length === 0 ? (
          <DashboardEmptyState compact title="No department revenue data" />
        ) : !hasRevenue ? (
          <DashboardEmptyState
            compact
            title={`No revenue recorded · ${sorted.length} dept${sorted.length > 1 ? "s" : ""}`}
          />
        ) : (
          <svg
            viewBox="0 0 260 220"
            role="img"
            aria-label="Revenue by department"
            className="mx-auto h-full w-full max-w-[220px]"
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              <filter id="textShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodColor="rgba(0,0,0,0.25)" />
              </filter>
            </defs>
            {circles.map((item, index) => {
              const cy = baseline - item.radius;
              const labelX = cx;
              const labelY = cy - item.radius + 26;
              const text = formatRevenue(item.revenue);

              return (
                <g key={item.name}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={item.radius}
                    fill={CIRCLE_COLORS[index % CIRCLE_COLORS.length]}
                    data-circle="revenue"
                  />
                  <text
                    x={labelX}
                    y={labelY}
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="700"
                    fill="white"
                    filter="url(#textShadow)"
                  >
                    {text}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>
    </DashboardCardShell>
  );
}

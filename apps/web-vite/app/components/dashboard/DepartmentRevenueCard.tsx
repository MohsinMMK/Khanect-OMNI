import { useMemo, useState } from "react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@khanect/ui";

export interface DepartmentRevenueDatum {
  name: string;
  revenue: number;
}

export interface DepartmentRevenueCardProps {
  data: DepartmentRevenueDatum[];
}

type PeriodOption = "month" | "quarter" | "year";

const CIRCLE_COLORS = [
  "color-mix(in oklab, var(--primary) 15%, transparent)",
  "color-mix(in oklab, var(--primary) 30%, transparent)",
  "color-mix(in oklab, var(--primary) 50%, transparent)",
  "color-mix(in oklab, var(--primary) 70%, transparent)",
];

const PERIOD_MULTIPLIERS: Record<PeriodOption, number> = {
  month: 1,
  quarter: 3,
  year: 12,
};

export function formatRevenue(value: number): string {
  if (value % 1 === 0) return `₹${value}K`;
  return `₹${value.toFixed(1)}K`;
}

export function DepartmentRevenueCard({ data }: DepartmentRevenueCardProps) {
  const [period, setPeriod] = useState<PeriodOption>("month");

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
    <Card className="h-full gap-0 overflow-hidden border border-border bg-secondary p-1.5 text-card-foreground shadow-none">
      <CardHeader className="flex shrink-0 flex-row items-center justify-between pl-3 pr-10 pb-2 pt-1">
        <CardTitle className="text-base font-semibold">Revenue by Dept.</CardTitle>
        <Select value={period} onValueChange={(v) => setPeriod(v as PeriodOption)}>
          <SelectTrigger aria-label="Revenue period" className="h-8 text-xs">
            <SelectValue placeholder="Period" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="month" className="text-xs">
                This Month
              </SelectItem>
              <SelectItem value="quarter" className="text-xs">
                This Quarter
              </SelectItem>
              <SelectItem value="year" className="text-xs">
                This Year
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 items-center justify-center rounded-3xl border border-border bg-card px-4 pb-4 pt-4">
        {sorted.length === 0 ? (
          <div className="text-sm text-muted-foreground">No department data</div>
        ) : !hasRevenue ? (
          <div className="flex flex-col items-center gap-2">
            <div className="text-sm text-muted-foreground">No revenue recorded</div>
            <div className="text-xs text-muted-foreground">
              {sorted.length} dept{sorted.length > 1 ? "s" : ""} · ₹0K
            </div>
          </div>
        ) : (
          <svg
            viewBox="0 0 260 220"
            role="img"
            aria-label="Revenue by department"
            className="h-full w-full max-h-[200px] max-w-[220px]"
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
      </CardContent>
    </Card>
  );
}

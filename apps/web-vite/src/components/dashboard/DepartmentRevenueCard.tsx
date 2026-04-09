import { useMemo, useState } from "react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Select,
  SelectContent,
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
  if (value % 1 === 0) return `$${value}K`;
  return `$${value}K`;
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

  const sorted = [...adjustedData].sort((a, b) => b.revenue - a.revenue);

  const cx = 130;
  const baseline = 210;
  const maxRadius = 100;
  const minRadius = 26;
  const radiusStep = (maxRadius - minRadius) / (sorted.length - 1);

  return (
    <Card className="h-full overflow-hidden border-transparent ring-0 bg-background/80 shadow-[0_0_24px_rgba(15,23,42,0.08)] backdrop-blur-sm">
      <CardHeader className="shrink-0 flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-base font-semibold">Revenue by Dept.</CardTitle>
        <Select value={period} onValueChange={(v) => setPeriod(v as PeriodOption)}>
          <SelectTrigger className="h-8 w-auto gap-1 rounded-full border-primary/30 bg-primary/5 px-3 text-xs font-medium text-primary">
            <SelectValue placeholder="Period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="month">This Month</SelectItem>
            <SelectItem value="quarter">This Quarter</SelectItem>
            <SelectItem value="year">This Year</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 items-center justify-center pb-4 pt-0">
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
          {sorted.map((item, index) => {
            const radius = maxRadius - index * radiusStep;
            const cy = baseline - radius;

            const labelX = cx;
            const labelY = cy - radius + 26;

            const text = formatRevenue(item.revenue);

            return (
              <g key={item.name}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={radius}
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
      </CardContent>
    </Card>
  );
}

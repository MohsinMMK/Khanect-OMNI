import { useState } from "react";
import { Area, AreaChart, XAxis } from "recharts";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ChartContainer,
  ChartTooltip,
  cn,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@khanect/ui";
import type { ChartConfig } from "@khanect/ui";

export type TimePeriod = "this-week" | "last-week" | "last-month";

export interface AverageWaitTimeDatum {
  label: string;
  minutes: number;
}

export interface AverageWaitTimeCardProps {
  data: Record<TimePeriod, AverageWaitTimeDatum[]>;
}

const PERIOD_LABELS: Record<TimePeriod, string> = {
  "this-week": "This Week",
  "last-week": "Last Week",
  "last-month": "Last Month",
};

const chartConfig = {
  waitTime: {
    label: "Wait Time",
    color: "var(--primary)",
  },
} satisfies ChartConfig;

export function formatWaitTime(minutes: number): string {
  if (minutes < 60) {
    return `${Math.round(minutes)} Min`;
  }
  const hours = minutes / 60;
  const rounded = Math.round(hours * 10) / 10;
  return `${rounded % 1 === 0 ? rounded.toFixed(0) : rounded} Hour`;
}

function WaitTimeTooltipContent({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ value?: number }>;
}) {
  if (!active || !payload?.length) return null;
  const minutes = payload[0]?.value ?? 0;

  return (
    <div className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
      {formatWaitTime(minutes)}
    </div>
  );
}

export function AverageWaitTimeCard({ data }: AverageWaitTimeCardProps) {
  const [period, setPeriod] = useState<TimePeriod>("last-week");
  const chartData = data[period];

  return (
    <Card className="h-full gap-0 overflow-hidden border border-border bg-secondary p-1.5 text-card-foreground shadow-none">
      <CardHeader className="flex shrink-0 flex-row items-center justify-between pl-3 pr-10 pb-2 pt-1">
        <CardTitle className="text-base font-semibold">Avg. Wait Time</CardTitle>
        <Select value={period} onValueChange={(v) => setPeriod(v as TimePeriod)}>
          <SelectTrigger className="h-8 w-auto gap-1 rounded-md border-border bg-secondary px-3 text-xs font-medium text-foreground">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="border-border bg-secondary text-foreground shadow-none">
            {(Object.keys(PERIOD_LABELS) as TimePeriod[]).map((key) => (
              <SelectItem key={key} value={key}>
                {PERIOD_LABELS[key]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col rounded-xl border border-border bg-card px-4 pb-4 pt-4">
        <ChartContainer config={chartConfig} className={cn("min-h-0 w-full flex-1")}>
          <AreaChart data={chartData} margin={{ top: 8, right: 12, left: 12, bottom: 0 }}>
            <defs>
              <linearGradient id="waitTimeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.3} />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tickMargin={8}
              tick={{ fill: "var(--muted-foreground)", fontSize: 12, fontWeight: 600 }}
            />
            <ChartTooltip
              cursor={{ stroke: "var(--primary)", strokeDasharray: "4 4", strokeWidth: 1.5 }}
              content={<WaitTimeTooltipContent />}
            />
            <Area
              type="natural"
              dataKey="minutes"
              stroke="var(--primary)"
              strokeWidth={2}
              fill="url(#waitTimeGradient)"
              dot={false}
              activeDot={{ r: 4, fill: "var(--primary)", stroke: "white", strokeWidth: 2 }}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

import { useState } from "react";
import { Area, AreaChart, XAxis } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  cn,
} from "@khanect/ui";
import type { ChartConfig } from "@khanect/ui";
import {
  DashboardCardShell,
  DashboardInsetToolbar,
  dashboardChartBodyClass,
  dashboardControlClass,
} from "./DashboardCardShell";
import { DashboardSelect, optionsFromRecord } from "./DashboardSelect";

export type TimePeriod = "this-week" | "last-week" | "last-month";

export interface AverageWaitTimeDatum {
  label: string;
  minutes: number;
}

export interface AverageWaitTimeCardProps {
  data: Record<TimePeriod, AverageWaitTimeDatum[]>;
  href?: string;
}

/** Closed trigger + popup labels must match exactly (value → label). */
export const WAIT_TIME_PERIOD_LABELS: Record<TimePeriod, string> = {
  "this-week": "This Week",
  "last-week": "Last Week",
  "last-month": "Last Month",
};

export const WAIT_TIME_PERIOD_OPTIONS = optionsFromRecord(WAIT_TIME_PERIOD_LABELS);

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

export function AverageWaitTimeCard({ data, href }: AverageWaitTimeCardProps) {
  const [period, setPeriod] = useState<TimePeriod>("last-week");
  const chartData = data[period];

  return (
    <DashboardCardShell
      title="Avg. Wait Time"
      description={
        <>
          <span className="hidden @[540px]/card:block">Average minutes to first consult</span>
          <span className="@[540px]/card:hidden">Avg. to first consult</span>
        </>
      }
      href={href}
      contentClassName="gap-2 px-2 pt-2 sm:px-4 sm:pt-3"
    >
      <DashboardInsetToolbar>
        <DashboardSelect
          value={period}
          onValueChange={setPeriod}
          options={WAIT_TIME_PERIOD_OPTIONS}
          aria-label="Time period"
        />
      </DashboardInsetToolbar>
      <div data-slot="dashboard-chart-body" className={cn(dashboardControlClass, dashboardChartBodyClass)}>
      <ChartContainer
        config={chartConfig}
        className="aspect-auto h-full min-h-0 w-full"
      >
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
      </div>
    </DashboardCardShell>
  );
}

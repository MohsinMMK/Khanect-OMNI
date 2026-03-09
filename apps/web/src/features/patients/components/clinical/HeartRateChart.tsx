"use client";

import { Line, LineChart, Tooltip, XAxis } from "recharts";
import { ChevronDown } from "@/components/icons/phosphor";
import { ResponsiveChartContainer } from "@/components/ui/responsive-chart-container";

interface HeartRateData {
  time: string;
  bpm: number;
}

interface HeartRateChartProps {
  data?: HeartRateData[];
}

const defaultData: HeartRateData[] = [
  { time: "10:00", bpm: 72 },
  { time: "10:30", bpm: 75 },
  { time: "11:00", bpm: 78 },
  { time: "11:30", bpm: 74 },
  { time: "12:00", bpm: 76 },
  { time: "12:30", bpm: 80 },
  { time: "13:00", bpm: 72 },
];

interface HeartRateTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number | string }>;
}

const CustomTooltip = ({ active, payload }: HeartRateTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl bg-card px-3 py-1.5 text-xs font-bold text-foreground shadow-soft dark:bg-card dark:text-foreground">
        {`${payload[0].value} bpm`}
      </div>
    );
  }
  return null;
};

export function HeartRateChart({ data = defaultData }: HeartRateChartProps) {
  const minBpm = Math.min(...data.map((entry) => entry.bpm));
  const maxBpm = Math.max(...data.map((entry) => entry.bpm));
  const avgBpm = Math.round(data.reduce((total, entry) => total + entry.bpm, 0) / data.length);

  return (
    <div className="flex flex-col gap-6 rounded-[28px] border border-border/50 bg-card/60 p-6 shadow-soft backdrop-blur-xl dark:border-border/50 dark:bg-card/40">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold tracking-tight text-foreground dark:text-foreground">Heart rate data</h3>
        <button className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-all hover:scale-105 hover:bg-primary/90">
          This week <ChevronDown className="h-4 w-4" />
        </button>
      </div>

      <div className="relative h-[200px] w-full">
        <div className="absolute left-[55%] top-[10%] z-10 flex -translate-x-1/2 flex-col items-center text-sm font-bold text-foreground drop-shadow-md dark:text-foreground">
          <span className="rounded-lg border border-border/50 bg-card/80 px-2 py-0.5 backdrop-blur-sm dark:border-border/50 dark:bg-muted/80">
            89 bpm
          </span>
          <div className="mt-1 h-10 w-px border-l-2 border-dashed border-primary/40" />
        </div>

        <ResponsiveChartContainer>
          <LineChart data={data} margin={{ top: 20, right: 10, left: 10, bottom: 0 }}>
            <XAxis
              dataKey="time"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "var(--chart-axis)", fontWeight: 600 }}
              dy={15}
              interval="preserveStartEnd"
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ stroke: "var(--chart-highlight)", strokeWidth: 1, strokeDasharray: "4 4", opacity: 0.5 }}
            />
            <Line
              type="monotone"
              dataKey="bpm"
              stroke="var(--chart-highlight)"
              strokeWidth={4}
              dot={false}
              activeDot={{ r: 8, fill: "var(--chart-highlight)", strokeWidth: 4, stroke: "var(--background)" }}
              style={{ filter: "drop-shadow(0px 10px 8px color-mix(in oklch, var(--primary) 20%, transparent))" }}
            />
          </LineChart>
        </ResponsiveChartContainer>
      </div>

      <div className="grid grid-cols-3 gap-4 border-t border-border pt-6 dark:border-border">
        <div className="flex flex-col items-center rounded-2xl bg-muted p-3 dark:bg-muted/30">
          <span className="text-2xl font-bold text-foreground dark:text-foreground">
            {avgBpm} <span className="text-sm font-semibold text-muted-foreground">bpm</span>
          </span>
          <span className="mt-1 text-[10px] font-bold tracking-widest text-muted-foreground uppercase dark:text-muted-foreground">AVERAGE</span>
        </div>
        <div className="flex flex-col items-center rounded-2xl bg-muted p-3 dark:bg-muted/30">
          <span className="text-2xl font-bold text-foreground dark:text-foreground">
            {minBpm} <span className="text-sm font-semibold text-muted-foreground">bpm</span>
          </span>
          <span className="mt-1 text-[10px] font-bold tracking-widest text-muted-foreground uppercase dark:text-muted-foreground">MINIMUM</span>
        </div>
        <div className="flex flex-col items-center rounded-2xl bg-muted p-3 dark:bg-muted/30">
          <span className="text-2xl font-bold text-foreground dark:text-foreground">
            {maxBpm} <span className="text-sm font-semibold text-muted-foreground">bpm</span>
          </span>
          <span className="mt-1 text-[10px] font-bold tracking-widest text-muted-foreground uppercase dark:text-muted-foreground">MAXIMUM</span>
        </div>
      </div>
    </div>
  );
}

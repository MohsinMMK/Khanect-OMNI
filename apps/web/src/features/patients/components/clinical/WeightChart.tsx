"use client";

import { Bar, BarChart, Cell, XAxis } from "recharts";
import { ChevronDown } from "@/components/icons/phosphor";
import { ResponsiveChartContainer } from "@/components/ui/responsive-chart-container";

interface WeightData {
  month: string;
  weight: number;
}

interface WeightChartProps {
  data?: WeightData[];
}

const defaultData: WeightData[] = [
  { month: "12/12/2023", weight: 58 },
  { month: "01/01/2024", weight: 65 },
  { month: "02/01/2024", weight: 60 },
  { month: "03/01/2024", weight: 90 },
  { month: "12/12/2024", weight: 62 },
];

export function WeightChart({ data = defaultData }: WeightChartProps) {
  const minWeight = Math.min(...data.map((entry) => entry.weight));
  const maxWeight = Math.max(...data.map((entry) => entry.weight));

  return (
    <div className="flex flex-col gap-6 rounded-[28px] border border-border/50 bg-card/60 p-6 shadow-soft backdrop-blur-xl dark:border-border/50 dark:bg-card/40">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold tracking-tight text-foreground dark:text-foreground">Weight</h3>
        <button className="flex items-center gap-2 rounded-full bg-chart-1 px-4 py-2 text-xs font-semibold text-foreground transition-all hover:scale-105 hover:opacity-90">
          Year <ChevronDown className="h-4 w-4" />
        </button>
      </div>

      <div className="h-[200px] w-full">
        <ResponsiveChartContainer>
          <BarChart data={data} barSize={28} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "var(--chart-axis)", fontWeight: 600 }}
              tickFormatter={(value, index) => (index === 0 || index === data.length - 1 ? value : "")}
              dy={15}
            />
            <Bar dataKey="weight" radius={[8, 8, 8, 8]}>
              {data.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={index === 3 ? "var(--chart-highlight)" : "var(--chart-series-3)"}
                  className={index === 3 ? "drop-shadow-sm" : ""}
                  style={index !== 3 ? { filter: "opacity(0.4) grayscale(0.5)" } : {}}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveChartContainer>
      </div>

      <div className="grid grid-cols-2 gap-4 border-t border-border pt-6 dark:border-border">
        <div className="flex flex-col items-center rounded-2xl bg-muted p-3 dark:bg-muted/30">
          <span className="text-2xl font-bold text-foreground dark:text-foreground">
            {minWeight} <span className="text-sm font-semibold text-muted-foreground">kg</span>
          </span>
          <span className="mt-1 text-[10px] font-bold tracking-widest text-muted-foreground uppercase dark:text-muted-foreground">MINIMUM</span>
        </div>
        <div className="flex flex-col items-center rounded-2xl bg-muted p-3 dark:bg-muted/30">
          <span className="text-2xl font-bold text-foreground dark:text-foreground">
            {maxWeight} <span className="text-sm font-semibold text-muted-foreground">kg</span>
          </span>
          <span className="mt-1 text-[10px] font-bold tracking-widest text-muted-foreground uppercase dark:text-muted-foreground">MAXIMUM</span>
        </div>
      </div>
    </div>
  );
}

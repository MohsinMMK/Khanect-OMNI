import { useMemo, useState } from "react";
import { CaretDown, CaretUp } from "@phosphor-icons/react";
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, XAxis, YAxis } from "recharts";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  cn,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@khanect/ui";

export type InpatientOverviewDatum = {
  month: string;
  value: number;
};

type InpatientOverviewCardProps = {
  data: InpatientOverviewDatum[];
};

type SortOption = "month-asc" | "month-desc" | "value-high" | "value-low";
type SourceOption = "all" | "inpatient" | "outpatient" | "emergency";

const BAR_PATTERNS = [
  { fill: "url(#inpatient-bar-primary)", stroke: "var(--primary)" },
  { fill: "url(#inpatient-bar-primary)", stroke: "var(--primary)" },
  { fill: "url(#inpatient-bar-primary)", stroke: "var(--primary)" },
  { fill: "url(#inpatient-bar-primary)", stroke: "var(--primary)" },
  { fill: "url(#inpatient-bar-primary)", stroke: "var(--primary)" },
  { fill: "url(#inpatient-bar-primary)", stroke: "var(--primary)" },
] as const;

function formatInpatientValue(value: number) {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(value);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ValuePillLabel(props: any) {
  const x = typeof props.x === "string" ? parseFloat(props.x) : (props.x ?? 0);
  const y = typeof props.y === "string" ? parseFloat(props.y) : (props.y ?? 0);
  const width = typeof props.width === "string" ? parseFloat(props.width) : (props.width ?? 0);
  const rawValue = typeof props.value === "number" ? props.value : Number(props.value ?? "0");
  const index = props.index ?? 0;
  const label = formatInpatientValue(rawValue);
  const isEven = index % 2 === 0;

  // Calculate pill size to fit inside the bar
  const padding = 4;
  const maxPillWidth = Math.max(32, width - padding * 2);
  const estimatedTextWidth = label.length * 7 + 8;
  const pillWidth = Math.min(estimatedTextWidth, maxPillWidth);
  const pillHeight = 18;

  // Center horizontally within the bar
  const pillX = x + (width - pillWidth) / 2;
  // Position inside the bar (top portion)
  const pillY = y + 6;

  // Adjust font size if pill is very small
  const fontSize = pillWidth < 36 ? 9 : 10;

  return (
    <g className="opacity-100">
      <rect
        x={pillX}
        y={pillY}
        width={pillWidth}
        height={pillHeight}
        rx={pillHeight / 2}
        fill="rgba(255,255,255,0.96)"
        stroke={isEven ? "var(--primary)" : "var(--border)"}
        strokeWidth={1}
      />
      <text
        x={pillX + pillWidth / 2}
        y={pillY + pillHeight / 2 + fontSize / 3}
        fill="#111827"
        fontSize={fontSize}
        fontWeight="700"
        textAnchor="middle"
      >
        {label}
      </text>
    </g>
  );
}

export function InpatientOverviewCard({ data }: InpatientOverviewCardProps) {
  const [sortBy, setSortBy] = useState<SortOption>("month-asc");
  const [source, setSource] = useState<SourceOption>("all");

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const sortedData = useMemo(() => {
    const sorted = [...data];
    switch (sortBy) {
      case "month-asc":
        return sorted;
      case "month-desc":
        return sorted.reverse();
      case "value-high":
        return sorted.sort((a, b) => b.value - a.value);
      case "value-low":
        return sorted.sort((a, b) => a.value - b.value);
      default:
        return sorted;
    }
  }, [data, sortBy]);

  return (
    <Card className="h-full overflow-hidden border-transparent ring-0 bg-gradient-to-br from-background/82 via-muted/35 to-muted/50 shadow-[0_0_24px_rgba(15,23,42,0.08)] backdrop-blur-sm">
      <CardHeader className="shrink-0 flex flex-col gap-2.5 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <CardTitle className="text-lg font-semibold">Inpatient Trend</CardTitle>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
            <SelectTrigger className="h-8 w-auto gap-1 rounded-full border-primary/30 bg-primary/5 px-3 text-xs font-medium text-primary">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="month-asc">Month (Jan-Dec)</SelectItem>
              <SelectItem value="month-desc">Month (Dec-Jan)</SelectItem>
              <SelectItem value="value-high">Value (High-Low)</SelectItem>
              <SelectItem value="value-low">Value (Low-High)</SelectItem>
            </SelectContent>
          </Select>
          <Select value={source} onValueChange={(v) => setSource(v as SourceOption)}>
            <SelectTrigger className="h-8 w-auto gap-1 rounded-full border-primary/30 bg-primary/5 px-3 text-xs font-medium text-primary">
              <SelectValue placeholder="Source" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sources</SelectItem>
              <SelectItem value="inpatient">Inpatient</SelectItem>
              <SelectItem value="outpatient">Outpatient</SelectItem>
              <SelectItem value="emergency">Emergency</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="flex h-full min-h-0 flex-col pt-0">
        <div className="min-h-0 flex-1">
          <ResponsiveContainer width="100%" height="100%" minWidth={240} minHeight={0}>
            <BarChart data={sortedData} margin={{ top: 12, right: 8, left: 8, bottom: -4 }} barCategoryGap="20%">
              <defs>
                <pattern id="inpatient-bar-primary" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                  <rect width="10" height="10" fill="var(--primary)" />
                  <rect width="3" height="10" fill="var(--primary-foreground)" opacity="0.32" />
                </pattern>
              </defs>
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12, fontWeight: 600 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                width={36}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              />
              <Bar
                dataKey="value"
                radius={[18, 18, 12, 12]}
                maxBarSize={54}
                animationDuration={prefersReducedMotion ? 0 : 800}
                animationEasing="ease-out"
                animationBegin={prefersReducedMotion ? 0 : 100}
              >
                <LabelList dataKey="value" position="top" content={<ValuePillLabel />} />
                {sortedData.map((entry, index) => {
                  const pattern = BAR_PATTERNS[index % BAR_PATTERNS.length];

                  return (
                    <Cell
                      key={`${entry.month}-${entry.value}`}
                      fill={pattern.fill}
                      stroke={pattern.stroke}
                      strokeWidth={1.25}
                      className={cn(
                        "transition-all duration-200 cursor-pointer opacity-95 hover:opacity-100 hover:stroke-[2px]",
                        index === 2 && "opacity-100",
                        "hover:[filter:drop-shadow(0_4px_12px_rgba(0,0,0,0.15))]"
                      )}
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 shrink-0 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <div className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-primary">
            <CaretUp className="size-3.5" weight="fill" />
            Peak occupancy is holding above the monthly baseline.
          </div>
          <div className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-muted-foreground">
            <CaretDown className="size-3.5" weight="fill" />
            Updated for {source === "all" ? "all" : source} admissions only.
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

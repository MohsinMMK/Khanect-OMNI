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
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  Separator,
  Badge,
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

// Mock department breakdown data
const DEPARTMENT_BREAKDOWN: Record<string, { name: string; value: number; color: string }[]> = {
  Jan: [
    { name: "General Medicine", value: 32, color: "bg-emerald-500" },
    { name: "Emergency", value: 28, color: "bg-rose-500" },
    { name: "Surgery", value: 15, color: "bg-blue-500" },
    { name: "Pediatrics", value: 10, color: "bg-amber-500" },
  ],
  Feb: [
    { name: "General Medicine", value: 35, color: "bg-emerald-500" },
    { name: "Emergency", value: 30, color: "bg-rose-500" },
    { name: "Surgery", value: 18, color: "bg-blue-500" },
    { name: "Pediatrics", value: 9, color: "bg-amber-500" },
  ],
  Mar: [
    { name: "General Medicine", value: 28, color: "bg-emerald-500" },
    { name: "Emergency", value: 25, color: "bg-rose-500" },
    { name: "Surgery", value: 14, color: "bg-blue-500" },
    { name: "Pediatrics", value: 11, color: "bg-amber-500" },
  ],
  Apr: [
    { name: "General Medicine", value: 38, color: "bg-emerald-500" },
    { name: "Emergency", value: 32, color: "bg-rose-500" },
    { name: "Surgery", value: 20, color: "bg-blue-500" },
    { name: "Pediatrics", value: 15, color: "bg-amber-500" },
  ],
  May: [
    { name: "General Medicine", value: 42, color: "bg-emerald-500" },
    { name: "Emergency", value: 35, color: "bg-rose-500" },
    { name: "Surgery", value: 22, color: "bg-blue-500" },
    { name: "Pediatrics", value: 19, color: "bg-amber-500" },
  ],
  Jun: [
    { name: "General Medicine", value: 45, color: "bg-emerald-500" },
    { name: "Emergency", value: 38, color: "bg-rose-500" },
    { name: "Surgery", value: 24, color: "bg-blue-500" },
    { name: "Pediatrics", value: 18, color: "bg-amber-500" },
  ],
  Jul: [
    { name: "General Medicine", value: 48, color: "bg-emerald-500" },
    { name: "Emergency", value: 40, color: "bg-rose-500" },
    { name: "Surgery", value: 26, color: "bg-blue-500" },
    { name: "Pediatrics", value: 20, color: "bg-amber-500" },
  ],
  Aug: [
    { name: "General Medicine", value: 46, color: "bg-emerald-500" },
    { name: "Emergency", value: 36, color: "bg-rose-500" },
    { name: "Surgery", value: 25, color: "bg-blue-500" },
    { name: "Pediatrics", value: 21, color: "bg-amber-500" },
  ],
  Sep: [
    { name: "General Medicine", value: 40, color: "bg-emerald-500" },
    { name: "Emergency", value: 33, color: "bg-rose-500" },
    { name: "Surgery", value: 21, color: "bg-blue-500" },
    { name: "Pediatrics", value: 16, color: "bg-amber-500" },
  ],
  Oct: [
    { name: "General Medicine", value: 34, color: "bg-emerald-500" },
    { name: "Emergency", value: 29, color: "bg-rose-500" },
    { name: "Surgery", value: 18, color: "bg-blue-500" },
    { name: "Pediatrics", value: 14, color: "bg-amber-500" },
  ],
  Nov: [
    { name: "General Medicine", value: 31, color: "bg-emerald-500" },
    { name: "Emergency", value: 26, color: "bg-rose-500" },
    { name: "Surgery", value: 16, color: "bg-blue-500" },
    { name: "Pediatrics", value: 15, color: "bg-amber-500" },
  ],
  Dec: [
    { name: "General Medicine", value: 36, color: "bg-emerald-500" },
    { name: "Emergency", value: 30, color: "bg-rose-500" },
    { name: "Surgery", value: 19, color: "bg-blue-500" },
    { name: "Pediatrics", value: 17, color: "bg-amber-500" },
  ],
};

// Mock top diagnoses
const TOP_DIAGNOSES: Record<string, { name: string; count: number }[]> = {
  Jan: [
    { name: "Respiratory Infections", count: 18 },
    { name: "Cardiovascular Issues", count: 12 },
    { name: "Orthopedic Injuries", count: 8 },
  ],
  Feb: [
    { name: "Respiratory Infections", count: 22 },
    { name: "Cardiovascular Issues", count: 14 },
    { name: "Gastrointestinal", count: 10 },
  ],
  Mar: [
    { name: "Allergies & Asthma", count: 15 },
    { name: "Respiratory Infections", count: 12 },
    { name: "Cardiovascular Issues", count: 9 },
  ],
  Apr: [
    { name: "Trauma & Injuries", count: 20 },
    { name: "Respiratory Infections", count: 16 },
    { name: "Cardiovascular Issues", count: 13 },
  ],
  May: [
    { name: "Heat-related Illness", count: 24 },
    { name: "Trauma & Injuries", count: 18 },
    { name: "Respiratory Infections", count: 14 },
  ],
  Jun: [
    { name: "Heat-related Illness", count: 28 },
    { name: "Trauma & Injuries", count: 20 },
    { name: "Gastrointestinal", count: 15 },
  ],
  Jul: [
    { name: "Heat-related Illness", count: 30 },
    { name: "Trauma & Injuries", count: 22 },
    { name: "Vector-borne Diseases", count: 18 },
  ],
  Aug: [
    { name: "Heat-related Illness", count: 26 },
    { name: "Vector-borne Diseases", count: 20 },
    { name: "Trauma & Injuries", count: 18 },
  ],
  Sep: [
    { name: "Vector-borne Diseases", count: 22 },
    { name: "Respiratory Infections", count: 18 },
    { name: "Trauma & Injuries", count: 14 },
  ],
  Oct: [
    { name: "Respiratory Infections", count: 20 },
    { name: "Dengue/Malaria", count: 12 },
    { name: "Cardiovascular Issues", count: 10 },
  ],
  Nov: [
    { name: "Respiratory Infections", count: 18 },
    { name: "Cardiovascular Issues", count: 11 },
    { name: "Diabetes Management", count: 8 },
  ],
  Dec: [
    { name: "Respiratory Infections", count: 24 },
    { name: "Cardiovascular Issues", count: 15 },
    { name: "Orthopedic Injuries", count: 10 },
  ],
};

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

interface MonthDetailSheetProps {
  month: string | null;
  totalValue: number;
  onClose: () => void;
}

function MonthDetailSheet({ month, totalValue, onClose }: MonthDetailSheetProps) {
  if (!month) return null;

  const departmentData = DEPARTMENT_BREAKDOWN[month] || [];
  const diagnoses = TOP_DIAGNOSES[month] || [];

  return (
    <Sheet open={!!month} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        className="w-full data-[side=right]:sm:max-w-[750px] data-[side=right]:top-4 data-[side=right]:bottom-4 data-[side=right]:right-2 data-[side=right]:h-auto rounded-lg p-0 pt-12"
        showCloseButton={true}
      >
        <div className="flex flex-col h-full">
          <SheetHeader className="space-y-4 px-6 pt-6 pb-4 shrink-0">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1">
                <SheetTitle className="text-xl font-semibold">{month} 2024</SheetTitle>
                <p className="text-sm text-muted-foreground">Monthly Admission Overview</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="default" className="text-base font-bold px-4 py-1.5">
                  {totalValue}
                </Badge>
              </div>
            </div>
          </SheetHeader>

          <Separator className="shrink-0" />

          <div className="flex-1 overflow-y-auto py-6 px-6 pb-8 space-y-8">
            {/* Department Breakdown */}
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Department Distribution</h3>
                <span className="text-xs text-muted-foreground">Admissions</span>
              </div>
              <div className="space-y-4">
                {departmentData.map((dept) => (
                  <div key={dept.name} className="group">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn("size-2.5 rounded-full", dept.color.replace("bg-", "bg-"))}
                        />
                        <span className="text-sm font-medium">{dept.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold tabular-nums">{dept.value}</span>
                        <span className="text-xs text-muted-foreground tabular-nums">
                          ({Math.round((dept.value / totalValue) * 100)}%)
                        </span>
                      </div>
                    </div>
                    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          dept.color,
                        )}
                        style={{ width: `${(dept.value / totalValue) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Top Diagnoses */}
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Top Primary Diagnoses</h3>
                <span className="text-xs text-muted-foreground">Cases</span>
              </div>
              <div className="space-y-3">
                {diagnoses.map((diagnosis, index) => (
                  <div
                    key={diagnosis.name}
                    className="flex items-center gap-4 p-3 rounded-lg border border-border/50 bg-card/50 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{diagnosis.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {Math.round((diagnosis.count / totalValue) * 100)}% of admissions
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold tabular-nums">{diagnosis.count}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-xl border border-border/50 bg-card p-4 flex flex-col items-center justify-center gap-1">
                <p className="text-2xl font-bold text-primary tabular-nums">
                  {Math.round(totalValue / 30)}
                </p>
                <p className="text-xs text-muted-foreground">Daily Avg</p>
              </div>
              <div className="rounded-xl border border-border/50 bg-card p-4 flex flex-col items-center justify-center gap-1">
                <p className="text-2xl font-bold text-success tabular-nums">
                  {Math.round((totalValue / 150) * 100)}%
                </p>
                <p className="text-xs text-muted-foreground">Capacity</p>
              </div>
              <div className="rounded-xl border border-border/50 bg-card p-4 flex flex-col items-center justify-center gap-1">
                <p className="text-2xl font-bold tabular-nums">{totalValue > 100 ? "↑" : "→"}</p>
                <p className="text-xs text-muted-foreground">Trend</p>
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function InpatientOverviewCard({ data }: InpatientOverviewCardProps) {
  const [sortBy, setSortBy] = useState<SortOption>("month-asc");
  const [source, setSource] = useState<SourceOption>("all");
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);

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

  const selectedMonthData = useMemo(() => {
    if (!selectedMonth) return null;
    return sortedData.find((d) => d.month === selectedMonth);
  }, [selectedMonth, sortedData]);

  return (
    <>
      <Card className="h-full overflow-hidden border-transparent ring-0 bg-background/80 shadow-[0_0_16px_rgba(15,23,42,0.05)] backdrop-blur-sm">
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
              <BarChart
                data={sortedData}
                margin={{ top: 12, right: 8, left: 8, bottom: -4 }}
                barCategoryGap="20%"
              >
                <defs>
                  <pattern
                    id="inpatient-bar-primary"
                    width="10"
                    height="10"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(35)"
                  >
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
                          "hover:[filter:drop-shadow(0_4px_12px_rgba(0,0,0,0.15))]",
                        )}
                        onClick={() => setSelectedMonth(entry.month)}
                        role="button"
                        aria-label={`View details for ${entry.month}: ${entry.value} admissions`}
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

      <MonthDetailSheet
        month={selectedMonth}
        totalValue={selectedMonthData?.value ?? 0}
        onClose={() => setSelectedMonth(null)}
      />
    </>
  );
}

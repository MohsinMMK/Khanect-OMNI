import { useMemo, useState } from "react";

import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, XAxis, YAxis } from "recharts";

import {
  Avatar,
  AvatarFallback,
  Card,
  CardPanel,
  cn,
  Drawer,
  DrawerPopup,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerPanel,
  Separator,
} from "@khanect/ui";
import {
  DashboardCardShell,
  DashboardInsetToolbar,
  dashboardChartBodyClass,
  dashboardControlClass,
} from "./DashboardCardShell";
import { DashboardEmptyState } from "./DashboardEmptyState";
import { DashboardSelect, optionsFromRecord } from "./DashboardSelect";

export type InpatientOverviewDatum = {
  month: string;
  value: number;
};

type InpatientOverviewCardProps = {
  data: InpatientOverviewDatum[];
  href?: string;
};

export type InpatientSortOption = "month-asc" | "month-desc" | "value-high" | "value-low";
export type InpatientSourceOption = "all" | "inpatient" | "outpatient" | "emergency";

/** Closed trigger + popup labels must match exactly (value → label). */
export const INPATIENT_SORT_LABELS: Record<InpatientSortOption, string> = {
  "month-asc": "Month (Jan–Dec)",
  "month-desc": "Month (Dec–Jan)",
  "value-high": "Value (High–Low)",
  "value-low": "Value (Low–High)",
};

export const INPATIENT_SOURCE_LABELS: Record<InpatientSourceOption, string> = {
  all: "All Sources",
  inpatient: "Inpatient",
  outpatient: "Outpatient",
  emergency: "Emergency",
};

export const INPATIENT_SORT_OPTIONS = optionsFromRecord(INPATIENT_SORT_LABELS);
export const INPATIENT_SOURCE_OPTIONS = optionsFromRecord(INPATIENT_SOURCE_LABELS);

// Mock department breakdown data
const DEPARTMENT_BREAKDOWN: Record<string, { name: string; value: number; color: string }[]> = {
  Jan: [
    { name: "General Medicine", value: 32, color: "bg-chart-2" },
    { name: "Emergency", value: 28, color: "bg-chart-1" },
    { name: "Surgery", value: 15, color: "bg-chart-3" },
    { name: "Pediatrics", value: 10, color: "bg-secondary" },
  ],
  Feb: [
    { name: "General Medicine", value: 35, color: "bg-chart-2" },
    { name: "Emergency", value: 30, color: "bg-chart-1" },
    { name: "Surgery", value: 18, color: "bg-chart-3" },
    { name: "Pediatrics", value: 9, color: "bg-secondary" },
  ],
  Mar: [
    { name: "General Medicine", value: 28, color: "bg-chart-2" },
    { name: "Emergency", value: 25, color: "bg-chart-1" },
    { name: "Surgery", value: 14, color: "bg-chart-3" },
    { name: "Pediatrics", value: 11, color: "bg-secondary" },
  ],
  Apr: [
    { name: "General Medicine", value: 38, color: "bg-chart-2" },
    { name: "Emergency", value: 32, color: "bg-chart-1" },
    { name: "Surgery", value: 20, color: "bg-chart-3" },
    { name: "Pediatrics", value: 15, color: "bg-secondary" },
  ],
  May: [
    { name: "General Medicine", value: 42, color: "bg-chart-2" },
    { name: "Emergency", value: 35, color: "bg-chart-1" },
    { name: "Surgery", value: 22, color: "bg-chart-3" },
    { name: "Pediatrics", value: 19, color: "bg-secondary" },
  ],
  Jun: [
    { name: "General Medicine", value: 45, color: "bg-chart-2" },
    { name: "Emergency", value: 38, color: "bg-chart-1" },
    { name: "Surgery", value: 24, color: "bg-chart-3" },
    { name: "Pediatrics", value: 18, color: "bg-secondary" },
  ],
  Jul: [
    { name: "General Medicine", value: 48, color: "bg-chart-2" },
    { name: "Emergency", value: 40, color: "bg-chart-1" },
    { name: "Surgery", value: 26, color: "bg-chart-3" },
    { name: "Pediatrics", value: 20, color: "bg-secondary" },
  ],
  Aug: [
    { name: "General Medicine", value: 46, color: "bg-chart-2" },
    { name: "Emergency", value: 36, color: "bg-chart-1" },
    { name: "Surgery", value: 25, color: "bg-chart-3" },
    { name: "Pediatrics", value: 21, color: "bg-secondary" },
  ],
  Sep: [
    { name: "General Medicine", value: 40, color: "bg-chart-2" },
    { name: "Emergency", value: 33, color: "bg-chart-1" },
    { name: "Surgery", value: 21, color: "bg-chart-3" },
    { name: "Pediatrics", value: 16, color: "bg-secondary" },
  ],
  Oct: [
    { name: "General Medicine", value: 34, color: "bg-chart-2" },
    { name: "Emergency", value: 29, color: "bg-chart-1" },
    { name: "Surgery", value: 18, color: "bg-chart-3" },
    { name: "Pediatrics", value: 14, color: "bg-secondary" },
  ],
  Nov: [
    { name: "General Medicine", value: 31, color: "bg-chart-2" },
    { name: "Emergency", value: 26, color: "bg-chart-1" },
    { name: "Surgery", value: 16, color: "bg-chart-3" },
    { name: "Pediatrics", value: 15, color: "bg-secondary" },
  ],
  Dec: [
    { name: "General Medicine", value: 36, color: "bg-chart-2" },
    { name: "Emergency", value: 30, color: "bg-chart-1" },
    { name: "Surgery", value: 19, color: "bg-chart-3" },
    { name: "Pediatrics", value: 17, color: "bg-secondary" },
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
        fill="var(--foreground)"
        fontSize={fontSize}
        fontWeight="400"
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
    <Drawer
      open={!!month}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      position="right"
    >
      <DrawerPopup variant="inset" showCloseButton className="w-full sm:max-w-[750px]">
        {/* pe-14 keeps the monthly total clear of the close button. */}
        <DrawerHeader className="shrink-0 pb-4 pe-14">
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <DrawerTitle className="text-xl font-semibold">{month} 2024</DrawerTitle>
              <DrawerDescription>Monthly Admission Overview</DrawerDescription>
            </div>
            <div className="flex items-center gap-3">
              {/* Plain metric text, not Badge: coss Badge's sm:text-xs would shrink it on desktop. */}
              <span className="text-base font-bold tabular-nums">{totalValue}</span>
            </div>
          </div>
        </DrawerHeader>

        <Separator className="shrink-0" />

        {/* pt-6! beats coss's "panel after header" pt-1: the Separator needs breathing room. */}
        <DrawerPanel className="flex flex-col gap-8 pt-6! pb-8">
          {/* Department Breakdown */}
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Department Distribution</h3>
              <span className="text-xs text-muted-foreground">Admissions</span>
            </div>
            <div className="flex flex-col gap-4">
              {departmentData.map((dept) => (
                <div key={dept.name} className="group">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn("size-2.5 rounded-full", dept.color.replace("bg-", "bg-"))}
                      />
                      <span >{dept.name}</span>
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
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Top Primary Diagnoses</h3>
              <span className="text-xs text-muted-foreground">Cases</span>
            </div>
            <div className="flex flex-col gap-3">
              {diagnoses.map((diagnosis, index) => (
                <Card key={diagnosis.name}>
                  <CardPanel className="flex items-center gap-4 p-3">
                    <Avatar className="size-8 shrink-0">
                      <AvatarFallback className="font-semibold tabular-nums">{index + 1}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate text-muted-foreground">{diagnosis.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {Math.round((diagnosis.count / totalValue) * 100)}% of admissions
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold tabular-nums text-muted-foreground">{diagnosis.count}</p>
                    </div>
                  </CardPanel>
                </Card>
              ))}
            </div>
          </div>

          <Separator />

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardPanel className="flex flex-col items-center justify-center gap-1 p-4">
                <p className="text-2xl font-bold text-primary tabular-nums">
                  {Math.round(totalValue / 30)}
                </p>
                <p className="text-xs text-muted-foreground">Daily Avg</p>
              </CardPanel>
            </Card>
            <Card>
              <CardPanel className="flex flex-col items-center justify-center gap-1 p-4">
                <p className="text-2xl font-bold text-primary tabular-nums">
                  {Math.round((totalValue / 150) * 100)}%
                </p>
                <p className="text-xs text-muted-foreground">Capacity</p>
              </CardPanel>
            </Card>
            <Card>
              <CardPanel className="flex flex-col items-center justify-center gap-1 p-4">
                <p className="text-2xl font-bold tabular-nums text-muted-foreground">{totalValue > 100 ? "↑" : "→"}</p>
                <p className="text-xs text-muted-foreground">Trend</p>
              </CardPanel>
            </Card>
          </div>
        </DrawerPanel>
      </DrawerPopup>
    </Drawer>
  );
}

export function InpatientOverviewCard({ data, href }: InpatientOverviewCardProps) {
  const [sortBy, setSortBy] = useState<InpatientSortOption>("month-asc");
  const [source, setSource] = useState<InpatientSourceOption>("all");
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

  const hasAdmissions = sortedData.some((item) => item.value > 0);

  return (
    <>
      <DashboardCardShell
        title="Inpatient Trend"
        description="Monthly admissions by source"
        href={href}
        contentClassName="gap-2 p-2"
      >
          <DashboardInsetToolbar>
            <DashboardSelect
              value={sortBy}
              onValueChange={setSortBy}
              options={INPATIENT_SORT_OPTIONS}
              aria-label="Sort trend"
            />
            <DashboardSelect
              value={source}
              onValueChange={setSource}
              options={INPATIENT_SOURCE_OPTIONS}
              aria-label="Trend source"
            />
          </DashboardInsetToolbar>
          <div
            data-slot="dashboard-chart-body"
            className={`${dashboardControlClass} ${dashboardChartBodyClass} flex`}
          >
            {hasAdmissions ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                data={sortedData}
                margin={{ top: 24, right: 8, left: 0, bottom: 0 }}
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
                  tickMargin={2}
                  width={28}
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
                          "hover:[filter:none]",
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
            ) : (
              <DashboardEmptyState compact title="No admission data" />
            )}
          </div>
      </DashboardCardShell>

      <MonthDetailSheet
        month={selectedMonth}
        totalValue={selectedMonthData?.value ?? 0}
        onClose={() => setSelectedMonth(null)}
      />
    </>
  );
}

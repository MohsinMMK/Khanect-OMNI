import { CaretDown, CaretUp } from "@phosphor-icons/react";
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, XAxis, YAxis } from "recharts";

import { Card, CardContent, CardHeader, CardTitle, cn } from "@khanect/ui";

export type InpatientOverviewDatum = {
  month: string;
  value: number;
};

type InpatientOverviewCardProps = {
  data: InpatientOverviewDatum[];
};

const BAR_PATTERNS = [
  { fill: "url(#inpatient-bar-dark)", stroke: "var(--foreground)" },
  { fill: "url(#inpatient-bar-dark)", stroke: "var(--foreground)" },
  { fill: "url(#inpatient-bar-dark)", stroke: "var(--foreground)" },
  { fill: "url(#inpatient-bar-dark)", stroke: "var(--foreground)" },
  { fill: "url(#inpatient-bar-dark)", stroke: "var(--foreground)" },
  { fill: "url(#inpatient-bar-dark)", stroke: "var(--foreground)" },
] as const;

function formatInpatientValue(value: number) {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(value);
}

function ValuePillLabel(props: {
  x?: number;
  y?: number;
  width?: number;
  value?: number | string;
  index?: number;
}) {
  const x = props.x ?? 0;
  const y = props.y ?? 0;
  const width = props.width ?? 0;
  const rawValue = typeof props.value === "number" ? props.value : Number(props.value ?? 0);
  const label = formatInpatientValue(rawValue);
  const isEven = (props.index ?? 0) % 2 === 0;
  const pillWidth = Math.max(42, label.length * 9 + 12);
  const pillHeight = 24;
  const pillX = x + Math.max(4, (width - pillWidth) / 2);
  const pillY = y + 3;

  return (
    <g>
      <rect
        x={pillX}
        y={pillY}
        width={pillWidth}
        height={pillHeight}
        rx={12}
        fill="rgba(255,255,255,0.96)"
        stroke={isEven ? "#dbeafe" : "#e5e7eb"}
      />
      <text
        x={pillX + pillWidth / 2}
        y={pillY + pillHeight / 2 + 3.5}
        fill="#111827"
        fontSize="10.5"
        fontWeight="700"
        textAnchor="middle"
      >
        {label}
      </text>
    </g>
  );
}

export function InpatientOverviewCard({ data }: InpatientOverviewCardProps) {
  return (
    <Card className="h-full overflow-hidden border-transparent ring-0 bg-gradient-to-br from-background/82 via-muted/35 to-muted/50 shadow-[0_0_24px_rgba(15,23,42,0.08)] backdrop-blur-sm">
      <CardHeader className="shrink-0 flex flex-col gap-2.5 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <CardTitle className="text-lg font-semibold">Inpatient Trend</CardTitle>
          <div className="space-y-0.5">
            <div className="text-3xl font-semibold tracking-tight text-blue-600">+73.6%</div>
            <p className="text-xs text-muted-foreground">better than last month</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-foreground/80">
          <div className="inline-flex min-h-9 items-center rounded-full border border-border/70 bg-white px-3 py-1.5 shadow-sm">
            Sort by Month <CaretDown className="ml-1 size-3.5" weight="bold" />
          </div>
          <div className="inline-flex min-h-9 items-center rounded-full border border-border/70 bg-white px-3 py-1.5 shadow-sm">
            All Sources
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex h-full min-h-0 flex-col pt-0">
        <div className="min-h-0 flex-1">
          <ResponsiveContainer width="100%" height="100%" minWidth={240} minHeight={0}>
            <BarChart data={data} margin={{ top: 12, right: 8, left: -12, bottom: -4 }} barCategoryGap="20%">
              <defs>
                <pattern id="inpatient-bar-dark" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                  <rect width="10" height="10" fill="var(--foreground)" />
                  <rect width="3" height="10" fill="var(--muted-foreground)" opacity="0.32" />
                </pattern>
              </defs>
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                tick={{ fill: "#64748b", fontSize: 12, fontWeight: 600 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                width={36}
                tick={{ fill: "#94a3b8", fontSize: 11 }}
              />
              <Bar dataKey="value" radius={[18, 18, 12, 12]} maxBarSize={54} isAnimationActive={false}>
                <LabelList dataKey="value" position="top" content={<ValuePillLabel />} />
                {data.map((entry, index) => {
                  const pattern = BAR_PATTERNS[index % BAR_PATTERNS.length];

                  return (
                    <Cell
                      key={`${entry.month}-${entry.value}`}
                      fill={pattern.fill}
                      stroke={pattern.stroke}
                      strokeWidth={1.25}
                      className={cn("transition-opacity", index === 2 ? "opacity-100" : "opacity-95")}
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 shrink-0 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <div className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">
            <CaretUp className="size-3.5" weight="fill" />
            Peak occupancy is holding above the monthly baseline.
          </div>
          <div className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
            <CaretDown className="size-3.5" weight="fill" />
            Updated for inpatient admissions only.
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

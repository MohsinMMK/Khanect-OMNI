import { Card, CardContent } from "@khanect/ui";
import { DotsThree, TrendDown, TrendUp } from "@/components/icons/phosphor";
import { cn } from "@khanect/ui";

type TrendTone = "positive" | "negative" | "neutral";
type ChartKind = "bars" | "area" | "grouped-bars" | "gauge";

interface KpiMetricCardProps {
  title: string;
  value: string;
  trend: string;
  trendTone?: TrendTone;
  chart: ChartKind;
  chartValue?: number;
  series?: number[];
}

const DEFAULT_SERIES = [42, 54, 48, 61, 58, 72, 66, 80, 74, 88, 82, 94];

export function KpiMetricCard({
  title,
  value,
  trend,
  trendTone = "positive",
  chart,
  chartValue = 68,
  series = DEFAULT_SERIES,
}: KpiMetricCardProps) {
  const TrendIcon = trendTone === "negative" ? TrendDown : TrendUp;

  return (
    <Card className="h-full gap-0 border border-border bg-secondary p-1.5 text-card-foreground shadow-none">
      <CardContent className="flex h-full flex-col gap-1.5 p-0">
        <div className="flex items-start justify-between gap-3 px-3 pb-1 pt-1">
          <h3 className="text-sm font-medium text-foreground">{title}</h3>
          <DotsThree className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </div>

        <div className="flex flex-1 items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-4">
          <div className="min-w-0">
            <div className="text-2xl font-semibold tracking-tight text-foreground">{value}</div>
            <div className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground">
              <TrendIcon
                className={cn(
                  "size-3",
                  trendTone === "negative" ? "text-destructive" : "text-success",
                )}
                aria-hidden="true"
              />
              <span
                className={cn(
                  "font-medium",
                  trendTone === "negative" ? "text-destructive" : "text-success",
                )}
              >
                {trend}
              </span>
              <span>vs last month</span>
            </div>
          </div>

          <div className="flex h-24 w-32 shrink-0 items-end justify-end">
            {chart === "bars" && <BarsChart series={series} />}
            {chart === "area" && <AreaChart series={series} />}
            {chart === "grouped-bars" && <GroupedBarsChart series={series} />}
            {chart === "gauge" && <GaugeChart value={chartValue} />}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function normalize(series: number[]) {
  const max = Math.max(...series, 1);
  return series.map((v) => Math.max(8, Math.round((v / max) * 56)));
}

function BarsChart({ series }: { series: number[] }) {
  const bars = normalize(series.slice(0, 14));
  return (
    <svg viewBox="0 0 96 64" className="h-full w-full" role="img" aria-label="Mini bar trend">
      {bars.map((h, i) => (
        <rect
          key={i}
          x={i * 6.2}
          y={64 - h}
          width="3.4"
          height={h}
          rx="1.4"
          className={i < 8 ? "fill-primary" : "fill-muted"}
        />
      ))}
    </svg>
  );
}

function AreaChart({ series }: { series: number[] }) {
  const values = normalize(series.slice(0, 10));
  const points = values
    .map((h, i) => `${i * 10.5},${64 - h}`)
    .join(" ");
  const area = `0,64 ${points} 94.5,64`;

  return (
    <svg viewBox="0 0 96 64" className="h-full w-full" role="img" aria-label="Mini area trend">
      <polygon points={area} className="fill-warning/10" />
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-warning"
      />
    </svg>
  );
}

function GroupedBarsChart({ series }: { series: number[] }) {
  const bars = normalize(series.slice(0, 12));
  return (
    <svg viewBox="0 0 96 64" className="h-full w-full" role="img" aria-label="Mini grouped bar trend">
      {bars.map((h, i) => (
        <rect
          key={i}
          x={i * 7.5}
          y={64 - h}
          width="3.8"
          height={h}
          rx="1.2"
          className={i % 4 === 2 ? "fill-primary" : "fill-muted"}
        />
      ))}
    </svg>
  );
}

function GaugeChart({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(100, value));
  const angle = -150 + (clamped / 100) * 120;
  const radians = (angle * Math.PI) / 180;
  const needleX = 48 + Math.cos(radians) * 24;
  const needleY = 48 + Math.sin(radians) * 24;

  return (
    <svg viewBox="0 0 96 64" className="h-full w-full" role="img" aria-label="Mini gauge">
      <path
        d="M18 48a30 30 0 0 1 60 0"
        fill="none"
        strokeWidth="7"
        strokeLinecap="round"
        className="stroke-muted"
      />
      <path
        d="M18 48a30 30 0 0 1 50-22"
        fill="none"
        strokeWidth="7"
        strokeLinecap="round"
        className="stroke-primary"
      />
      <path
        d="M68 26a30 30 0 0 1 10 22"
        fill="none"
        strokeWidth="7"
        strokeLinecap="round"
        className="stroke-warning"
      />
      <line
        x1="48"
        y1="48"
        x2={needleX}
        y2={needleY}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="text-warning"
      />
      <circle cx="48" cy="48" r="4" className="fill-warning" />
    </svg>
  );
}

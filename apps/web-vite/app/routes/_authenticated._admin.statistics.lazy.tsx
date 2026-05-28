import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createLazyFileRoute } from "@tanstack/react-router";
import {
  Badge,
  Button,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
} from "@khanect/ui";
import { cn } from "@khanect/ui/lib/utils";
import {
  ArrowsClockwise,
  ChartBar,
  CreditCard,
  Download,
  ShieldCheck,
} from "@/components/icons/phosphor";
import {
  StatisticsReportsDashboard,
  type StatisticsReportFilters,
} from "../components/statistics/StatisticsReportsDashboard";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import {
  exportStatisticsReportServerFn,
  reportHistoryQueryOptions,
  statisticsKeys,
  statisticsOverviewQueryOptions,
} from "../lib/server-fns/statistics";
import { downloadStatisticsFile } from "../lib/statistics/export";
import { buildStatisticsReportData } from "../lib/statistics/reporting-view-model";
import type { StatisticsTrendDatum } from "../lib/server/statistics-data";
import { Area, AreaChart, ResponsiveContainer } from "recharts";

export const Route = createLazyFileRoute("/_authenticated/_admin/statistics")({
  component: StatisticsPage,
  pendingComponent: ContentSkeleton,
});

/* ------------------------------------------------------------------ */
/*  Insight card configuration                                        */
/* ------------------------------------------------------------------ */

type InsightCardDef = {
  key: string;
  label: string;
  icon: typeof CreditCard;
  colorClass: string;
  sparklineColor: string;
};

const insightCardDefs: InsightCardDef[] = [
  {
    key: "collection",
    label: "Collection rate",
    icon: CreditCard,
    colorClass: "border-l-success bg-success/5",
    sparklineColor: "var(--success)",
  },
  {
    key: "risk",
    label: "Operational risk",
    icon: ShieldCheck,
    colorClass: "border-l-destructive bg-destructive/5",
    sparklineColor: "var(--destructive)",
  },
  {
    key: "pressure",
    label: "Service pressure",
    icon: ChartBar,
    colorClass: "border-l-info bg-info/5",
    sparklineColor: "var(--info)",
  },
];

/* ------------------------------------------------------------------ */
/*  Sparkline — tiny decorative area chart                            */
/* ------------------------------------------------------------------ */

function Sparkline({
  data,
  color,
  id,
}: {
  data: StatisticsTrendDatum[];
  color: string;
  id: string;
}) {
  if (data.length < 2) return null;

  const gradId = `spark-${id}`;

  return (
    <ResponsiveContainer width={48} height={24}>
      <AreaChart data={data} margin={{ top: 1, right: 0, bottom: 1, left: 0 }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.25} />
            <stop offset="100%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <Area
          type="monotoneX"
          dataKey="value"
          stroke={color}
          strokeWidth={1.5}
          fill={`url(#${gradId})`}
          dot={false}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/* ------------------------------------------------------------------ */
/*  Main page                                                         */
/* ------------------------------------------------------------------ */

export function StatisticsPage() {
  const { data } = useQuery({
    ...statisticsOverviewQueryOptions,
    enabled: typeof window !== "undefined",
  });
  const { data: exportHistory = [] } = useQuery(reportHistoryQueryOptions);
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<StatisticsReportFilters>({
    dateRange: "30d",
    persona: "all",
    department: "All departments",
  });
  const [isExporting, setIsExporting] = useState(false);

  /* ----- derived (all hooks before any early return) -------------- */
  const insightCards = useMemo(
    () =>
      data
        ? [
            {
              ...insightCardDefs[0],
              value: `${data.financial.collectionRate}%`,
              detail: `${data.financial.overdueInvoiceCount} overdue`,
              sparklineData: data.trends.revenue,
            },
            {
              ...insightCardDefs[1],
              value: data.compliance.critical.toString(),
              detail: `${data.compliance.total} tracked`,
              sparklineData: [] as StatisticsTrendDatum[],
            },
            {
              ...insightCardDefs[2],
              value: data.overview.openTaskCount.toString(),
              detail: `${data.overview.fulfillmentQueueCount} in queue`,
              sparklineData: data.trends.tasks,
            },
          ]
        : [],
    [data],
  );

  /* ----- loading -------------------------------------------------- */
  if (!data) {
    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-5 w-10" />
        </div>
        <div className="grid gap-2 md:grid-cols-3">
          <Skeleton className="h-16 rounded-lg" />
          <Skeleton className="h-16 rounded-lg" />
          <Skeleton className="h-16 rounded-lg" />
        </div>
        <Skeleton className="h-8 w-96" />
        <Skeleton className="h-[400px] rounded-lg" />
      </div>
    );
  }

  /* ----- derived -------------------------------------------------- */
  const reportData = buildStatisticsReportData(data, filters);
  const departmentOptions = ["All departments", ...data.departments.map((d) => d.name)];
  const personaOptions = ["all", ...data.personas.map((p) => p.key)];

  async function handleExport() {
    setIsExporting(true);
    try {
      const result = await exportStatisticsReportServerFn({ data: filters });
      downloadStatisticsFile(result.csv, result.filename);
      await queryClient.invalidateQueries({ queryKey: statisticsKeys.history() });
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {/* ── Unified header: title + actions ───────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">Statistics & Reports</h1>
            <Badge variant="secondary" className="h-5 text-xs">
              Live
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1">
            Operational metrics, financial summaries, and compliance reporting
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-7 gap-1.5 text-xs"
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: statisticsKeys.overview() });
              queryClient.invalidateQueries({ queryKey: statisticsKeys.history() });
            }}
          >
            <ArrowsClockwise className="size-3" />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button
            size="sm"
            onClick={() => void handleExport()}
            disabled={isExporting}
            className="h-7 gap-1.5 text-xs"
          >
            <Download className="size-3" />
            {isExporting ? "Exporting..." : "Export"}
          </Button>
        </div>
      </div>

      {/* ── Filters row ───────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={filters.dateRange}
          onValueChange={(value) => setFilters((f) => ({ ...f, dateRange: value ?? f.dateRange }))}
        >
          <SelectTrigger aria-label="Date range" className="h-7 w-[130px] text-xs">
            <SelectValue placeholder="Date range" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="7d" className="text-xs">
                Last 7 days
              </SelectItem>
              <SelectItem value="30d" className="text-xs">
                Last 30 days
              </SelectItem>
              <SelectItem value="90d" className="text-xs">
                Last 90 days
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
        <Select
          value={filters.persona}
          onValueChange={(value) => setFilters((f) => ({ ...f, persona: value ?? f.persona }))}
        >
          <SelectTrigger aria-label="Persona" className="h-7 w-[130px] text-xs">
            <SelectValue placeholder="Persona" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {personaOptions.map((p) => (
                <SelectItem key={p} value={p} className="text-xs">
                  {p === "all" ? "All personas" : p.charAt(0).toUpperCase() + p.slice(1)}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Select
          value={filters.department}
          onValueChange={(value) =>
            setFilters((f) => ({ ...f, department: value ?? f.department }))
          }
        >
          <SelectTrigger aria-label="Department" className="h-7 w-[150px] text-xs">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {departmentOptions.map((d) => (
                <SelectItem key={d} value={d} className="text-xs">
                  {d}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <span className="hidden text-xs text-muted-foreground sm:inline">
          Updated{" "}
          {new Date(data.generatedAt).toLocaleString("en-IN", {
            dateStyle: "short",
            timeStyle: "short",
          })}
        </span>
      </div>

      {/* ── Compact executive insight strip ───────────────── */}
      <div className="grid gap-2 md:grid-cols-3">
        {insightCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.key}
              className={cn(
                "rounded-lg border border-border/70 border-l-[3px] px-3 py-2 transition-all duration-200",
                card.colorClass,
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Icon className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground truncate">
                    {card.label}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {card.sparklineData.length >= 2 && (
                    <div className="opacity-70">
                      <Sparkline
                        data={card.sparklineData}
                        color={card.sparklineColor}
                        id={card.key}
                      />
                    </div>
                  )}
                  <span className="text-xl font-semibold tracking-tight">{card.value}</span>
                </div>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground pl-6">{card.detail}</p>
            </div>
          );
        })}
      </div>

      {/* ── Headless reporting dashboard (tabs + content) ── */}
      <StatisticsReportsDashboard
        data={reportData}
        filters={filters}
        exportHistory={exportHistory}
        onFiltersChange={setFilters}
        onExport={() => void handleExport()}
        isExporting={isExporting}
        headless
      />
    </div>
  );
}

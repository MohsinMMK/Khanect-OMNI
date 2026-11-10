import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createLazyFileRoute } from "@tanstack/react-router";
import {
  Badge,
  Button,
  Card,
  CardPanel,
  CardDescription,
  CardHeader,
  CardTitle,
  Select,
  SelectPopup,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
} from "@khanect/ui";
import {
  ChartColumnIcon,
  CreditCardIcon,
  DownloadIcon,
  RefreshCwIcon,
  ShieldAlertIcon,
} from "lucide-react";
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
import type { DashboardStatsResult, StatisticsTrendDatum } from "../lib/server/view-types";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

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
  icon: typeof CreditCardIcon;
  sparklineColor: string;
};

const insightCardDefs: InsightCardDef[] = [
  {
    key: "collection",
    label: "Collection rate",
    icon: CreditCardIcon,
    sparklineColor: "var(--chart-1)",
  },
  {
    key: "risk",
    label: "Operational risk",
    icon: ShieldAlertIcon,
    sparklineColor: "var(--chart-2)",
  },
  {
    key: "pressure",
    label: "Service pressure",
    icon: ChartColumnIcon,
    sparklineColor: "var(--chart-3)",
  },
];

const DATE_RANGE_ITEMS = [
  { label: "Last 7 days", value: "7d" },
  { label: "Last 30 days", value: "30d" },
  { label: "Last 90 days", value: "90d" },
];

function normalizeDashboardStats(source: DashboardStatsResult): DashboardStatsResult {
  return {
    generatedAt: source.generatedAt ?? new Date().toISOString(),
    overview: {
      patientCount: source.overview?.patientCount ?? 0,
      appointmentsTodayCount: source.overview?.appointmentsTodayCount ?? 0,
      staffCount: source.overview?.staffCount ?? 0,
      revenueThisMonth: source.overview?.revenueThisMonth ?? 0,
      openTaskCount: source.overview?.openTaskCount ?? 0,
      alertCount: source.overview?.alertCount ?? 0,
      fulfillmentQueueCount: source.overview?.fulfillmentQueueCount ?? 0,
      occupancyCount: source.overview?.occupancyCount ?? 0,
      occupiedBeds: source.overview?.occupiedBeds ?? 0,
      availableBeds: source.overview?.availableBeds ?? 0,
    },
    personas: source.personas ?? [],
    departments: source.departments ?? [],
    financial: {
      paidRevenue: source.financial?.paidRevenue ?? 0,
      pendingRevenue: source.financial?.pendingRevenue ?? 0,
      overdueRevenue: source.financial?.overdueRevenue ?? 0,
      overdueInvoiceCount: source.financial?.overdueInvoiceCount ?? 0,
      averageInvoiceValue: source.financial?.averageInvoiceValue ?? 0,
      collectionRate: source.financial?.collectionRate ?? 0,
    },
    compliance: {
      total: source.compliance?.total ?? 0,
      compliant: source.compliance?.compliant ?? 0,
      nonCompliant: source.compliance?.nonCompliant ?? 0,
      pending: source.compliance?.pending ?? 0,
      dueSoon: source.compliance?.dueSoon ?? 0,
      critical: source.compliance?.critical ?? 0,
      items: source.compliance?.items ?? [],
    },
    trends: {
      appointments: source.trends?.appointments ?? [],
      revenue: source.trends?.revenue ?? [],
      tasks: source.trends?.tasks ?? [],
    },
    charts: source.charts ?? {
      monthlyAdmissions: [],
      departmentOccupancy: [],
      waitTimes: {
        "this-week": [],
        "last-week": [],
        "last-month": [],
      },
      departmentRevenue: [],
    },
    warning: source.warning ?? null,
  };
}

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
  const normalizedData = useMemo(() => (data ? normalizeDashboardStats(data) : null), [data]);

  const insightCards = useMemo(
    () =>
      normalizedData
        ? [
            {
              ...insightCardDefs[0],
              value: `${normalizedData.financial.collectionRate}%`,
              detail: `${normalizedData.financial.overdueInvoiceCount} overdue`,
              sparklineData: normalizedData.trends.revenue,
            },
            {
              ...insightCardDefs[1],
              value: normalizedData.compliance.critical.toString(),
              detail: `${normalizedData.compliance.total} tracked`,
              sparklineData: [] as StatisticsTrendDatum[],
            },
            {
              ...insightCardDefs[2],
              value: normalizedData.overview.openTaskCount.toString(),
              detail: `${normalizedData.overview.fulfillmentQueueCount} in queue`,
              sparklineData: normalizedData.trends.tasks,
            },
          ]
        : [],
    [normalizedData],
  );

  /* ----- loading -------------------------------------------------- */
  if (!normalizedData) {
    return (
      <PageSurface>
        <PageHeader
          title="Statistics & Reports"
          description="Operational metrics, financial summaries, and compliance reporting."
        />
        <div className="grid gap-3 md:grid-cols-3">
          <Skeleton className="h-24 rounded-4xl" />
          <Skeleton className="h-24 rounded-4xl" />
          <Skeleton className="h-24 rounded-4xl" />
        </div>
        <Skeleton className="h-9 w-96 rounded-full" />
        <Skeleton className="h-[400px] rounded-4xl" />
      </PageSurface>
    );
  }

  /* ----- derived -------------------------------------------------- */
  const reportData = buildStatisticsReportData(normalizedData, filters);
  const departmentItems = ["All departments", ...normalizedData.departments.map((d) => d.name)].map(
    (name) => ({ label: name, value: name }),
  );
  const personaItems = ["all", ...normalizedData.personas.map((p) => p.key)].map((key) => ({
    label: key === "all" ? "All personas" : key.charAt(0).toUpperCase() + key.slice(1),
    value: key,
  }));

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
    <PageSurface>
      <PageHeader
        title="Statistics & Reports"
        description="Operational metrics, financial summaries, and compliance reporting."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => {
                queryClient.invalidateQueries({ queryKey: statisticsKeys.overview() });
                queryClient.invalidateQueries({ queryKey: statisticsKeys.history() });
              }}
            >
              <RefreshCwIcon data-icon="inline-end" />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Button
              size="sm"
              onClick={() => void handleExport()}
              disabled={isExporting}
              className="gap-1.5"
            >
              <DownloadIcon data-icon="inline-end" />
              {isExporting ? "Exporting..." : "Export"}
            </Button>
          </>
        }
      />
      <Card>
        <CardPanel className="flex flex-wrap items-center gap-3">
          <Badge variant="secondary" className="h-5 text-xs">
            Live
          </Badge>
          <Select
            items={DATE_RANGE_ITEMS}
            value={filters.dateRange}
            onValueChange={(value) =>
              setFilters((f) => ({ ...f, dateRange: value ?? f.dateRange }))
            }
          >
            <SelectTrigger aria-label="Date range" className="w-[150px]">
              <SelectValue placeholder="Date range" />
            </SelectTrigger>
            <SelectPopup>
              <SelectGroup>
                {DATE_RANGE_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value} className="text-xs">
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectPopup>
          </Select>
          <Select
            items={personaItems}
            value={filters.persona}
            onValueChange={(value) => setFilters((f) => ({ ...f, persona: value ?? f.persona }))}
          >
            <SelectTrigger aria-label="Persona" className="w-[150px]">
              <SelectValue placeholder="Persona" />
            </SelectTrigger>
            <SelectPopup>
              <SelectGroup>
                {personaItems.map((item) => (
                  <SelectItem key={item.value} value={item.value} className="text-xs">
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectPopup>
          </Select>
          <Select
            items={departmentItems}
            value={filters.department}
            onValueChange={(value) =>
              setFilters((f) => ({ ...f, department: value ?? f.department }))
            }
          >
            <SelectTrigger aria-label="Department" className="w-[180px]">
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectPopup>
              <SelectGroup>
                {departmentItems.map((item) => (
                  <SelectItem key={item.value} value={item.value} className="text-xs">
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectPopup>
          </Select>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            Updated{" "}
            {new Date(normalizedData.generatedAt).toLocaleString("en-IN", {
              dateStyle: "short",
              timeStyle: "short",
            })}
          </span>
        </CardPanel>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        {insightCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.key}>
              <CardHeader className="flex flex-row items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                    <Icon />
                  </span>
                  <div className="min-w-0">
                    <CardDescription className="truncate">{card.label}</CardDescription>
                    <CardTitle className="mt-1 text-2xl tracking-tight">{card.value}</CardTitle>
                  </div>
                </div>
                {card.sparklineData.length >= 2 && (
                  <Sparkline data={card.sparklineData} color={card.sparklineColor} id={card.key} />
                )}
              </CardHeader>
              <CardPanel>
                <p className="text-sm text-muted-foreground">{card.detail}</p>
              </CardPanel>
            </Card>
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
    </PageSurface>
  );
}

"use client";

import { useMemo, useState } from "react";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardAction,
  CardPanel,
  CardDescription,
  CardHeader,
  CardTitle,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
  Empty,
  EmptyDescription,
  Field,
  FieldLabel,
  Frame,
  FramePanel,
  Select,
  SelectPopup,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsPanel,
  TabsList,
  TabsTab,
} from "@khanect/ui";
import { ChevronDownIcon, ChevronUpIcon, DownloadIcon, RefreshCwIcon } from "lucide-react";
import { DataCard, StatCard, StatCardGrid } from "@/components/shell/page-kit";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts";

export type StatisticsReportFilters = {
  dateRange: string;
  persona: string;
  department: string;
};

export type StatisticsReportHistoryItem = {
  id: string;
  reportType: string;
  format: string;
  generatedAt: string;
  generatedBy: string | null;
  periodLabel: string;
  fileSize: number | null;
};

export type StatisticsTrendPoint = {
  label: string;
  appointments: number;
  tasks: number;
  revenue: number;
  occupancy: number;
};

export type StatisticsKpiCard = {
  label: string;
  value: string;
  delta: string;
  trend: "up" | "down" | "flat";
  note: string;
};

export type StatisticsAlertItem = {
  label: string;
  value: number;
};

export type StatisticsPersonaSummary = {
  key: string;
  label: string;
  description: string;
  workload: number;
  throughput: number;
  backlog: number;
  sla: string;
  status: string;
  highlight: string;
  metrics: Array<{ label: string; value: string }>;
};

export type StatisticsDepartmentSummary = {
  id: string;
  name: string;
  code: string;
  occupancy: number;
  staffCount: number;
  patientLoad: number;
  revenue: number | null;
  complianceRisk: number | null;
  trend: string;
};

export type StatisticsFinancialSummary = {
  paidRevenue: number;
  pendingRevenue: number;
  overdueInvoices: number;
  averageInvoiceValue: number;
  collectionRate: number;
  topOutstanding: Array<{ label: string; value: number }>;
};

export type StatisticsComplianceSummary = {
  compliant: number;
  nonCompliant: number;
  pending: number;
  dueSoon: number;
  critical: number;
  topIssues: Array<{ label: string; value: number }>;
};

export type StatisticsReportData = {
  generatedAt: string;
  warning?: string | null;
  overview: {
    kpis: StatisticsKpiCard[];
    trends: StatisticsTrendPoint[];
    alerts: StatisticsAlertItem[];
  };
  personas: StatisticsPersonaSummary[];
  departments: StatisticsDepartmentSummary[];
  financial: StatisticsFinancialSummary;
  compliance: StatisticsComplianceSummary;
};

type StatisticsReportsDashboardProps = {
  data: StatisticsReportData;
  filters: StatisticsReportFilters;
  exportHistory?: StatisticsReportHistoryItem[];
  onFiltersChange?: (filters: StatisticsReportFilters) => void;
  onRefresh?: () => void;
  onExport?: () => void;
  isExporting?: boolean;
  title?: string;
  description?: string;
  /** When true, the dashboard skips its own card header (title/filters/actions). The parent page renders those instead. */
  headless?: boolean;
};

const DATE_RANGE_ITEMS = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
];

const overviewChartConfig = {
  appointments: { label: "Appointments", color: "var(--chart-1)" },
  tasks: { label: "Tasks", color: "var(--chart-2)" },
  occupancy: { label: "Occupancy", color: "var(--chart-3)" },
} as const;

const financeChartConfig = {
  revenue: { label: "Revenue", color: "var(--chart-4)" },
} as const;

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDepartmentMetric(value: number | null) {
  return value == null ? "Unavailable" : value.toString();
}

function getStatusVariant(status: string): "default" | "secondary" | "outline" | "destructive" {
  const normalized = status.toLowerCase();

  if (normalized.includes("critical") || normalized.includes("risk")) {
    return "destructive";
  }

  if (normalized.includes("watch") || normalized.includes("pending")) {
    return "outline";
  }

  if (
    normalized.includes("healthy") ||
    normalized.includes("stable") ||
    normalized.includes("compliant")
  ) {
    return "secondary";
  }

  return "default";
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-sm text-muted-foreground">{eyebrow}</p>
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-base font-medium text-foreground">
          {title}
        </h2>
        <p className="max-w-3xl text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

export function StatisticsReportsDashboard({
  data,
  filters,
  exportHistory = [],
  onFiltersChange,
  onRefresh,
  onExport,
  isExporting = false,
  title = "Statistics & Reports",
  description = "A tenant-wide reporting workspace for operational personas, department activity, finance, and compliance.",
  headless = false,
}: StatisticsReportsDashboardProps) {
  const departmentItems = useMemo(
    () =>
      ["All departments", ...data.departments.map((department) => department.name)].map(
        (department) => ({ value: department, label: department }),
      ),
    [data.departments],
  );

  const personaItems = ["all", ...data.personas.map((persona) => persona.key)].map((persona) => ({
    value: persona,
    label: persona === "all" ? "All personas" : persona.charAt(0).toUpperCase() + persona.slice(1),
  }));

  const [exportsOpen, setExportsOpen] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      {!headless && (
        <Card>
          <CardHeader className="flex flex-col gap-4 border-b">
            {/* Compact Title Row */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-xl">{title}</CardTitle>
                  <Badge variant="secondary">Live</Badge>
                </div>
                <CardDescription className="max-w-xl">{description}</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={onRefresh}>
                  <RefreshCwIcon data-icon="inline-start" />
                  <span className="hidden sm:inline">Refresh</span>
                </Button>
                <Button size="sm" onClick={onExport} disabled={isExporting}>
                  <DownloadIcon data-icon="inline-start" />
                  {isExporting ? "Exporting..." : "Export"}
                </Button>
              </div>
            </div>

            {/* Compact Inline Filters */}
            <div className="flex flex-wrap items-end gap-3 pt-1">
              <Field className="min-w-[120px] flex-1">
                <FieldLabel>Date range</FieldLabel>
                <Select
                  items={DATE_RANGE_ITEMS}
                  value={filters.dateRange}
                  onValueChange={(value) =>
                    onFiltersChange?.({
                      ...filters,
                      dateRange: value ?? filters.dateRange,
                    })
                  }
                >
                  <SelectTrigger aria-label="Date range" className="w-full">
                    <SelectValue placeholder="Date range" />
                  </SelectTrigger>
                  <SelectPopup>
                    <SelectGroup>
                      {DATE_RANGE_ITEMS.map((item) => (
                        <SelectItem key={item.value} value={item.value} >
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectPopup>
                </Select>
              </Field>

              <Field className="min-w-[120px] flex-1">
                <FieldLabel>Persona</FieldLabel>
                <Select
                  items={personaItems}
                  value={filters.persona}
                  onValueChange={(value) =>
                    onFiltersChange?.({
                      ...filters,
                      persona: value ?? filters.persona,
                    })
                  }
                >
                  <SelectTrigger aria-label="Persona" className="w-full">
                    <SelectValue placeholder="Persona" />
                  </SelectTrigger>
                  <SelectPopup>
                    <SelectGroup>
                      {personaItems.map((item) => (
                        <SelectItem key={item.value} value={item.value} >
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectPopup>
                </Select>
              </Field>

              <Field className="min-w-[120px] flex-1">
                <FieldLabel>Department</FieldLabel>
                <Select
                  items={departmentItems}
                  value={filters.department}
                  onValueChange={(value) =>
                    onFiltersChange?.({
                      ...filters,
                      department: value ?? filters.department,
                    })
                  }
                >
                  <SelectTrigger aria-label="Department" className="w-full">
                    <SelectValue placeholder="Department" />
                  </SelectTrigger>
                  <SelectPopup>
                    <SelectGroup>
                      {departmentItems.map((item) => (
                        <SelectItem key={item.value} value={item.value} >
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectPopup>
                </Select>
              </Field>

              <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground whitespace-nowrap pb-2">
                <span>Updated</span>
                <span>
                  {new Date(data.generatedAt).toLocaleString("en-IN", {
                    dateStyle: "short",
                    timeStyle: "short",
                  })}
                </span>
              </div>
            </div>
          </CardHeader>

          {data.warning ? (
            <CardPanel className="p-4 pt-3">
              <Alert>
                <AlertDescription>{data.warning}</AlertDescription>
              </Alert>
            </CardPanel>
          ) : null}
        </Card>
      )}

      {headless && data.warning ? (
        <Alert>
          <AlertDescription>{data.warning}</AlertDescription>
        </Alert>
      ) : null}

      {/* Collapsible Recent Exports: the coss Card is the Collapsible root */}
      <Card render={<Collapsible open={exportsOpen} onOpenChange={setExportsOpen} />}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <span>Recent exports</span>
            <Badge variant="outline">{exportHistory.length}</Badge>
          </CardTitle>
          <CardAction>
            <CollapsibleTrigger render={<Button variant="ghost" size="sm" />}>
              {exportsOpen ? "Hide" : "Show"} history
              {exportsOpen ? (
                <ChevronUpIcon data-icon="inline-end" />
              ) : (
                <ChevronDownIcon data-icon="inline-end" />
              )}
            </CollapsibleTrigger>
          </CardAction>
        </CardHeader>
        <CollapsiblePanel>
          <CardPanel>
            {exportHistory.length > 0 ? (
              <Frame>
                {exportHistory.map((item) => (
                  <FramePanel key={item.id} className="flex flex-col gap-1 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium capitalize text-muted-foreground">{item.format}</p>
                      <Badge variant="secondary">{item.reportType}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{item.periodLabel}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(item.generatedAt).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.fileSize != null ? `${item.fileSize} bytes` : "Size unavailable"}
                    </p>
                  </FramePanel>
                ))}
              </Frame>
            ) : (
              <Empty className="py-4 md:py-4">
                <EmptyDescription>No exports recorded yet</EmptyDescription>
              </Empty>
            )}
          </CardPanel>
        </CollapsiblePanel>
      </Card>

      <Tabs defaultValue="overview" className="flex flex-col gap-4">
        <TabsList className="w-fit max-w-full overflow-x-auto">
          <TabsTab value="overview">Overview</TabsTab>
          <TabsTab value="personas">Personas</TabsTab>
          <TabsTab value="departments">Departments</TabsTab>
          <TabsTab value="finance">Finance</TabsTab>
        </TabsList>

        <TabsPanel value="overview" className="flex flex-col gap-6">
          <SectionHeading
            eyebrow="Hospital Pulse"
            title="Overview"
            description="Track what changed across appointments, workload, collections, and operational pressure in one place."
          />

          <StatCardGrid className="md:grid-cols-2 xl:grid-cols-4 @5xl/main:grid-cols-4">
            {data.overview.kpis.map((kpi) => (
              <StatCard
                key={kpi.label}
                title={kpi.label}
                value={kpi.value}
                trend={kpi.delta}
                trendTone={
                  kpi.trend === "up" ? "positive" : kpi.trend === "down" ? "negative" : "neutral"
                }
                footerPrimary={kpi.note}
              />
            ))}
          </StatCardGrid>

          <div className="grid gap-4 xl:grid-cols-[1.5fr_0.95fr]">
            <Card className="min-h-[400px]">
              <CardHeader>
                <CardTitle className="text-lg">Operational momentum</CardTitle>
                <CardDescription>
                  Appointments, tasks, and occupancy pressure for the selected range.
                </CardDescription>
              </CardHeader>
              <CardPanel className="min-h-[320px]">
                <ChartContainer config={overviewChartConfig} className="min-h-[320px] w-full">
                  <LineChart
                    accessibilityLayer
                    data={data.overview.trends}
                    margin={{ left: 8, right: 8, top: 12, bottom: 0 }}
                  >
                    <CartesianGrid vertical={false} />
                    <XAxis axisLine={false} dataKey="label" tickLine={false} tickMargin={12} />
                    <YAxis axisLine={false} tickLine={false} tickMargin={8} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      dataKey="appointments"
                      stroke="var(--color-appointments)"
                      strokeWidth={2.5}
                      dot={false}
                    />
                    <Line
                      dataKey="tasks"
                      stroke="var(--color-tasks)"
                      strokeWidth={2.5}
                      dot={false}
                    />
                    <Line
                      dataKey="occupancy"
                      stroke="var(--color-occupancy)"
                      strokeWidth={2.5}
                      dot={false}
                    />
                  </LineChart>
                </ChartContainer>
              </CardPanel>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Attention queue</CardTitle>
                <CardDescription>
                  Signals worth checking before they become operational drag.
                </CardDescription>
              </CardHeader>
              <CardPanel>
                {data.overview.alerts.length > 0 ? (
                  <Frame>
                    {data.overview.alerts.map((item) => (
                      <FramePanel
                        key={item.label}
                        className="flex items-center justify-between gap-3 px-4 py-3"
                      >
                        <div className="flex flex-col gap-1">
                          <p className="text-sm font-medium text-muted-foreground">{item.label}</p>
                          <p className="text-xs text-muted-foreground">
                            Current count for the selected reporting slice.
                          </p>
                        </div>
                        <Badge variant={item.value > 0 ? "outline" : "secondary"}>{item.value}</Badge>
                      </FramePanel>
                    ))}
                  </Frame>
                ) : (
                  <Empty className="py-10 md:py-10">
                    <EmptyDescription>No alerting signals for this slice.</EmptyDescription>
                  </Empty>
                )}
              </CardPanel>
            </Card>
          </div>
        </TabsPanel>

        <TabsPanel value="personas" className="flex flex-col gap-6">
          <PersonaSection personas={data.personas} />
        </TabsPanel>

        <TabsPanel value="departments" className="flex flex-col gap-6">
          <DepartmentSection departments={data.departments} />
        </TabsPanel>

        <TabsPanel value="finance" className="flex flex-col gap-6">
          <FinancialComplianceSection
            financial={data.financial}
            compliance={data.compliance}
            trends={data.overview.trends}
          />
        </TabsPanel>
      </Tabs>
    </div>
  );
}

function PersonaSection({ personas }: { personas: StatisticsPersonaSummary[] }) {
  return (
    <section className="flex flex-col gap-4">
      <SectionHeading
        eyebrow="Operational Personas"
        title="Operational Personas"
        description="Compare workload, throughput, backlog, and service-level health across each operational persona."
      />

      {personas.length > 0 ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {personas.map((persona) => (
            <Card key={persona.key}>
              <CardHeader className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <CardTitle className="text-xl">{persona.label}</CardTitle>
                    <CardDescription>{persona.description}</CardDescription>
                  </div>
                  <Badge variant={getStatusVariant(persona.status)}>{persona.status}</Badge>
                </div>
                <MetricPanel
                  className="sm:grid-cols-4"
                  metrics={[
                    { label: "Workload", value: persona.workload.toString() },
                    { label: "Throughput", value: persona.throughput.toString() },
                    { label: "Backlog", value: persona.backlog.toString() },
                    { label: "SLA", value: persona.sla },
                  ]}
                />
              </CardHeader>
              <CardPanel>
                <Frame>
                  <FramePanel className="px-4 py-3">
                    <p className="text-sm font-medium text-muted-foreground">{persona.highlight}</p>
                  </FramePanel>
                  <FramePanel className="grid gap-3 p-4 sm:grid-cols-2">
                    {persona.metrics.map((metric) => (
                      <Metric key={metric.label} label={metric.label} value={metric.value} />
                    ))}
                  </FramePanel>
                </Frame>
              </CardPanel>
            </Card>
          ))}
        </div>
      ) : (
        <SectionEmpty>No persona data available</SectionEmpty>
      )}
    </section>
  );
}

function DepartmentSection({ departments }: { departments: StatisticsDepartmentSummary[] }) {
  const chartData = useMemo(
    () =>
      departments.map((department) => ({
        name: department.code,
        occupancy: department.occupancy,
        patientLoad: department.patientLoad,
      })),
    [departments],
  );

  const chartConfig = {
    occupancy: { label: "Occupancy", color: "var(--chart-1)" },
    patientLoad: { label: "Patient load", color: "var(--chart-2)" },
  } as const;

  return (
    <section className="flex flex-col gap-4">
      <SectionHeading
        eyebrow="Departments"
        title="Departments"
        description="See which departments are running hot and where staffing is concentrated. Revenue and compliance fields only render when the schema exposes a real department relationship."
      />

      {departments.length > 0 ? (
        <div className="grid gap-4 xl:grid-cols-[1.15fr_1fr]">
          <Card className="min-h-[380px]">
            <CardHeader>
              <CardTitle className="text-lg">Department comparison</CardTitle>
              <CardDescription>Occupancy and patient load side by side.</CardDescription>
            </CardHeader>
            <CardPanel className="min-h-[300px]">
              <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
                <BarChart
                  accessibilityLayer
                  data={chartData}
                  margin={{ left: 4, right: 4, top: 12, bottom: 0 }}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis axisLine={false} dataKey="name" tickLine={false} tickMargin={12} />
                  <YAxis axisLine={false} tickLine={false} tickMargin={8} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="occupancy" fill="var(--color-occupancy)" radius={[10, 10, 0, 0]} />
                  <Bar
                    dataKey="patientLoad"
                    fill="var(--color-patientLoad)"
                    radius={[10, 10, 0, 0]}
                  />
                </BarChart>
              </ChartContainer>
            </CardPanel>
          </Card>

          <DataCard
            title="Department ledger"
            description="Sortable view for staffing, volume, and risk review."
            layout="table"
          >
              <Table variant="card">
                <TableHeader>
                  <TableRow>
                    <TableHead>Department</TableHead>
                    <TableHead>Occupancy</TableHead>
                    <TableHead>Staff</TableHead>
                    <TableHead>Patients</TableHead>
                    <TableHead>Risk</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {departments.map((department) => (
                    <TableRow key={department.id}>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <span className="font-medium">{department.name}</span>
                          <span className="text-xs text-muted-foreground">{department.code}</span>
                        </div>
                      </TableCell>
                      <TableCell>{department.occupancy}%</TableCell>
                      <TableCell>{department.staffCount}</TableCell>
                      <TableCell>{department.patientLoad}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            department.complianceRisk != null && department.complianceRisk > 0
                              ? "outline"
                              : "secondary"
                          }
                        >
                          {formatDepartmentMetric(department.complianceRisk)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
          </DataCard>
        </div>
      ) : (
        <SectionEmpty>No department data available</SectionEmpty>
      )}
    </section>
  );
}

function FinancialComplianceSection({
  financial,
  compliance,
  trends,
}: {
  financial: StatisticsFinancialSummary;
  compliance: StatisticsComplianceSummary;
  trends: StatisticsTrendPoint[];
}) {
  return (
    <section className="flex flex-col gap-4">
      <SectionHeading
        eyebrow="Financial & compliance"
        title="Financial & compliance"
        description="Balance revenue pressure with audit and consent health before issues spill into operations."
      />

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="min-h-[340px]">
          <CardHeader>
            <CardTitle className="text-lg">Revenue progression</CardTitle>
            <CardDescription>
              Paid collections across the selected reporting window.
            </CardDescription>
          </CardHeader>
          <CardPanel className="min-h-[260px]">
            <ChartContainer config={financeChartConfig} className="min-h-[260px] w-full">
              <AreaChart
                accessibilityLayer
                data={trends}
                margin={{ left: 4, right: 4, top: 12, bottom: 0 }}
              >
                <CartesianGrid vertical={false} />
                <XAxis axisLine={false} dataKey="label" tickLine={false} tickMargin={12} />
                <YAxis axisLine={false} tickLine={false} tickMargin={8} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  dataKey="revenue"
                  type="monotone"
                  fill="var(--color-revenue)"
                  fillOpacity={0.22}
                  stroke="var(--color-revenue)"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ChartContainer>
          </CardPanel>
        </Card>

        <div className="grid gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Finance snapshot</CardTitle>
            </CardHeader>
            <CardPanel>
              <MetricPanel
                className="sm:grid-cols-2"
                metrics={[
                  { label: "Paid", value: formatCurrency(financial.paidRevenue) },
                  { label: "Pending", value: formatCurrency(financial.pendingRevenue) },
                  { label: "Overdue invoices", value: financial.overdueInvoices.toString() },
                  { label: "Collection rate", value: `${financial.collectionRate}%` },
                ]}
              />
            </CardPanel>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Compliance pulse</CardTitle>
            </CardHeader>
            <CardPanel>
              <MetricPanel
                className="sm:grid-cols-2"
                metrics={[
                  { label: "Compliant", value: compliance.compliant.toString() },
                  { label: "Non-compliant", value: compliance.nonCompliant.toString() },
                  { label: "Due soon", value: compliance.dueSoon.toString() },
                  { label: "Critical", value: compliance.critical.toString() },
                ]}
              />
            </CardPanel>
          </Card>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Top outstanding balances</CardTitle>
          </CardHeader>
          <CardPanel>
            <Frame>
              {financial.topOutstanding.map((item) => (
                <FramePanel key={item.label} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="flex flex-col gap-1">
                    <p className="text-sm font-medium text-muted-foreground">{item.label}</p>
                    <p className="text-xs text-muted-foreground">
                      Average invoice value {formatCurrency(financial.averageInvoiceValue)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">{formatCurrency(item.value)}</span>
                </FramePanel>
              ))}
            </Frame>
          </CardPanel>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Top compliance issues</CardTitle>
          </CardHeader>
          <CardPanel>
            <Frame>
              {compliance.topIssues.map((item) => (
                <FramePanel key={item.label} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="flex flex-col gap-1">
                    <p className="text-sm font-medium text-muted-foreground">{item.label}</p>
                    <p className="text-xs text-muted-foreground">
                      Pending or non-compliant records to clear.
                    </p>
                  </div>
                  <Badge variant={item.value > 0 ? "outline" : "secondary"}>{item.value}</Badge>
                </FramePanel>
              ))}
            </Frame>
          </CardPanel>
        </Card>
      </div>
    </section>
  );
}

/** A labelled value inside a metric FramePanel. */
function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-lg font-semibold text-muted-foreground">{value}</p>
    </div>
  );
}

/** A grid of metrics in one coss Frame panel; `className` sets the column count. */
function MetricPanel({
  metrics,
  className,
}: {
  metrics: { label: string; value: string }[];
  className?: string;
}) {
  return (
    <Frame>
      <FramePanel className={`grid gap-3 p-4 ${className ?? ""}`}>
        {metrics.map((metric) => (
          <Metric key={metric.label} label={metric.label} value={metric.value} />
        ))}
      </FramePanel>
    </Frame>
  );
}

/** An empty tab section: coss Empty in a Card. */
function SectionEmpty({ children }: { children: React.ReactNode }) {
  return (
    <Card>
      <CardPanel>
        <Empty className="min-h-[180px] py-6 md:py-6">
          <EmptyDescription>{children}</EmptyDescription>
        </Empty>
      </CardPanel>
    </Card>
  );
}

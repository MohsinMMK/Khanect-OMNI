"use client";

import { useMemo, useState } from "react";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Select,
  SelectContent,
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
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@khanect/ui";
import { CaretDown, CaretUp, Download, ArrowsClockwise } from "@phosphor-icons/react";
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

function getTrendVariant(trend: StatisticsKpiCard["trend"]): "default" | "secondary" | "outline" {
  if (trend === "up") {
    return "default";
  }

  if (trend === "down") {
    return "outline";
  }

  return "secondary";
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
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
        {eyebrow}
      </p>
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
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
  const departmentOptions = useMemo(
    () => ["All departments", ...data.departments.map((department) => department.name)],
    [data.departments],
  );

  const personaOptions = ["all", ...data.personas.map((persona) => persona.key)];

  const [exportsOpen, setExportsOpen] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      {!headless && (
        <Card className="overflow-hidden border-border/70 bg-gradient-to-br from-background via-card to-muted/30">
          <CardHeader className="flex flex-col gap-3 p-4 border-b border-border/60 bg-background/80">
            {/* Compact Title Row */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-xl tracking-tight">{title}</CardTitle>
                  <Badge variant="secondary" className="text-[10px] h-5">
                    Live
                  </Badge>
                </div>
                <CardDescription className="text-xs max-w-xl">{description}</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={onRefresh} className="h-8 gap-1.5">
                  <ArrowsClockwise className="size-3.5" />
                  <span className="hidden sm:inline">Refresh</span>
                </Button>
                <Button size="sm" onClick={onExport} disabled={isExporting} className="h-8 gap-1.5">
                  <Download className="size-3.5" />
                  {isExporting ? "Exporting..." : "Export"}
                </Button>
              </div>
            </div>

            {/* Compact Inline Filters */}
            <div className="flex flex-wrap items-end gap-3 pt-1">
              <div className="flex flex-col gap-1.5 min-w-[120px] flex-1">
                <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Date range
                </span>
                <Select
                  value={filters.dateRange}
                  onValueChange={(value) =>
                    onFiltersChange?.({
                      ...filters,
                      dateRange: value ?? filters.dateRange,
                    })
                  }
                >
                  <SelectTrigger aria-label="Date range" className="h-8 text-xs">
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
              </div>

              <div className="flex flex-col gap-1.5 min-w-[120px] flex-1">
                <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Persona
                </span>
                <Select
                  value={filters.persona}
                  onValueChange={(value) =>
                    onFiltersChange?.({
                      ...filters,
                      persona: value ?? filters.persona,
                    })
                  }
                >
                  <SelectTrigger aria-label="Persona" className="h-8 text-xs">
                    <SelectValue placeholder="Persona" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {personaOptions.map((persona) => (
                        <SelectItem key={persona} value={persona} className="text-xs">
                          {persona === "all"
                            ? "All personas"
                            : persona.charAt(0).toUpperCase() + persona.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5 min-w-[120px] flex-1">
                <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Department
                </span>
                <Select
                  value={filters.department}
                  onValueChange={(value) =>
                    onFiltersChange?.({
                      ...filters,
                      department: value ?? filters.department,
                    })
                  }
                >
                  <SelectTrigger aria-label="Department" className="h-8 text-xs">
                    <SelectValue placeholder="Department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {departmentOptions.map((department) => (
                        <SelectItem key={department} value={department} className="text-xs">
                          {department}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="hidden sm:flex items-center gap-1.5 text-[10px] text-muted-foreground whitespace-nowrap pb-2">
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
            <CardContent className="p-4 pt-3">
              <Alert className="py-2">
                <AlertDescription className="text-xs">{data.warning}</AlertDescription>
              </Alert>
            </CardContent>
          ) : null}
        </Card>
      )}

      {headless && data.warning ? (
        <Alert className="py-2">
          <AlertDescription className="text-xs">{data.warning}</AlertDescription>
        </Alert>
      ) : null}

      {/* Collapsible Recent Exports */}
      <Collapsible
        open={exportsOpen}
        onOpenChange={setExportsOpen}
        className="border-border/70 bg-card/80 rounded-lg border"
      >
        <CollapsibleTrigger className="flex w-full items-center justify-between p-3 text-left hover:bg-muted/30 transition-colors rounded-lg cursor-pointer">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Recent exports</span>
            <Badge variant="outline" className="text-[10px] h-5">
              {exportHistory.length}
            </Badge>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <span className="text-xs hidden sm:inline">
              {exportsOpen ? "Hide" : "Show"} history
            </span>
            {exportsOpen ? <CaretUp className="size-4" /> : <CaretDown className="size-4" />}
          </div>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="px-3 pb-3">
            {exportHistory.length > 0 ? (
              <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
                {exportHistory.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-border/60 bg-background/80 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium capitalize">{item.format}</p>
                      <Badge variant="secondary" className="text-[10px] h-5">
                        {item.reportType}
                      </Badge>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">{item.periodLabel}</p>
                    <p className="mt-1 text-xs">
                      {new Date(item.generatedAt).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {item.fileSize != null ? `${item.fileSize} bytes` : "Size unavailable"}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground py-2">No exports recorded yet</p>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>

      <Tabs defaultValue="overview" className="flex flex-col gap-4">
        <TabsList className="grid w-full grid-cols-4 lg:w-[32rem]">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="personas">Personas</TabsTrigger>
          <TabsTrigger value="departments">Departments</TabsTrigger>
          <TabsTrigger value="finance">Finance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="flex flex-col gap-6">
          <SectionHeading
            eyebrow="Hospital Pulse"
            title="Overview"
            description="Track what changed across appointments, workload, collections, and operational pressure in one place."
          />

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {data.overview.kpis.map((kpi) => (
              <Card key={kpi.label} className="border-border/70 bg-card/90 shadow-sm">
                <CardHeader className="flex flex-col gap-2">
                  <CardDescription>{kpi.label}</CardDescription>
                  <div className="flex items-center justify-between gap-3">
                    <CardTitle className="text-3xl tracking-tight">{kpi.value}</CardTitle>
                    <Badge variant={getTrendVariant(kpi.trend)}>{kpi.delta}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{kpi.note}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid gap-4 xl:grid-cols-[1.5fr_0.95fr]">
            <Card className="border-border/70 min-h-[400px]">
              <CardHeader>
                <CardTitle className="text-lg">Operational momentum</CardTitle>
                <CardDescription>
                  Appointments, tasks, and occupancy pressure for the selected range.
                </CardDescription>
              </CardHeader>
              <CardContent className="min-h-[320px]">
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
              </CardContent>
            </Card>

            <Card className="border-border/70">
              <CardHeader>
                <CardTitle className="text-lg">Attention queue</CardTitle>
                <CardDescription>
                  Signals worth checking before they become operational drag.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {data.overview.alerts.length > 0 ? (
                  data.overview.alerts.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/30 px-4 py-3"
                    >
                      <div className="flex flex-col gap-1">
                        <p className="text-sm font-medium">{item.label}</p>
                        <p className="text-xs text-muted-foreground">
                          Current count for the selected reporting slice.
                        </p>
                      </div>
                      <Badge variant={item.value > 0 ? "outline" : "secondary"}>{item.value}</Badge>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border border-dashed border-border bg-muted/20 px-4 py-10 text-center text-sm text-muted-foreground">
                    No alerting signals for this slice.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="personas" className="flex flex-col gap-6">
          <PersonaSection personas={data.personas} />
        </TabsContent>

        <TabsContent value="departments" className="flex flex-col gap-6">
          <DepartmentSection departments={data.departments} />
        </TabsContent>

        <TabsContent value="finance" className="flex flex-col gap-6">
          <FinancialComplianceSection
            financial={data.financial}
            compliance={data.compliance}
            trends={data.overview.trends}
          />
        </TabsContent>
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
            <Card key={persona.key} className="border-border/70 bg-card/95">
              <CardHeader className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <CardTitle className="text-xl">{persona.label}</CardTitle>
                    <CardDescription>{persona.description}</CardDescription>
                  </div>
                  <Badge variant={getStatusVariant(persona.status)}>{persona.status}</Badge>
                </div>
                <div className="grid gap-3 sm:grid-cols-4">
                  <MetricPill label="Workload" value={persona.workload.toString()} />
                  <MetricPill label="Throughput" value={persona.throughput.toString()} />
                  <MetricPill label="Backlog" value={persona.backlog.toString()} />
                  <MetricPill label="SLA" value={persona.sla} />
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="rounded-xl border border-border/60 bg-muted/25 px-4 py-3">
                  <p className="text-sm font-medium">{persona.highlight}</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {persona.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-xl border border-border/60 bg-background px-4 py-3"
                    >
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                        {metric.label}
                      </p>
                      <p className="mt-2 text-lg font-semibold">{metric.value}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed border-border/80">
          <CardContent className="flex min-h-[180px] items-center justify-center text-center text-sm text-muted-foreground">
            No persona data available
          </CardContent>
        </Card>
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
          <Card className="border-border/70 min-h-[380px]">
            <CardHeader>
              <CardTitle className="text-lg">Department comparison</CardTitle>
              <CardDescription>Occupancy and patient load side by side.</CardDescription>
            </CardHeader>
            <CardContent className="min-h-[300px]">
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
            </CardContent>
          </Card>

          <Card className="border-border/70">
            <CardHeader>
              <CardTitle className="text-lg">Department ledger</CardTitle>
              <CardDescription>
                Sortable view for staffing, volume, and risk review.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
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
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="border-dashed border-border/80">
          <CardContent className="flex min-h-[180px] items-center justify-center text-center text-sm text-muted-foreground">
            No department data available
          </CardContent>
        </Card>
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
        <Card className="border-border/70 min-h-[340px]">
          <CardHeader>
            <CardTitle className="text-lg">Revenue progression</CardTitle>
            <CardDescription>
              Paid collections across the selected reporting window.
            </CardDescription>
          </CardHeader>
          <CardContent className="min-h-[260px]">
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
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <Card className="border-border/70">
            <CardHeader>
              <CardTitle className="text-lg">Finance snapshot</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <MetricPill label="Paid" value={formatCurrency(financial.paidRevenue)} />
              <MetricPill label="Pending" value={formatCurrency(financial.pendingRevenue)} />
              <MetricPill label="Overdue invoices" value={financial.overdueInvoices.toString()} />
              <MetricPill label="Collection rate" value={`${financial.collectionRate}%`} />
            </CardContent>
          </Card>

          <Card className="border-border/70">
            <CardHeader>
              <CardTitle className="text-lg">Compliance pulse</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <MetricPill label="Compliant" value={compliance.compliant.toString()} />
              <MetricPill label="Non-compliant" value={compliance.nonCompliant.toString()} />
              <MetricPill label="Due soon" value={compliance.dueSoon.toString()} />
              <MetricPill label="Critical" value={compliance.critical.toString()} />
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="border-border/70">
          <CardHeader>
            <CardTitle className="text-lg">Top outstanding balances</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {financial.topOutstanding.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/25 px-4 py-3"
              >
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground">
                    Average invoice value {formatCurrency(financial.averageInvoiceValue)}
                  </p>
                </div>
                <span className="text-sm font-semibold">{formatCurrency(item.value)}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-border/70">
          <CardHeader>
            <CardTitle className="text-lg">Top compliance issues</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {compliance.topIssues.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/25 px-4 py-3"
              >
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground">
                    Pending or non-compliant records to clear.
                  </p>
                </div>
                <Badge variant={item.value > 0 ? "outline" : "secondary"}>{item.value}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function MetricPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border/60 bg-muted/20 px-4 py-3">
      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
      <p className="mt-2 text-lg font-semibold">{value}</p>
    </div>
  );
}

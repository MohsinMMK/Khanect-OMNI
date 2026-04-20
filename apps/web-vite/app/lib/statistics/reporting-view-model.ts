import type {
  DashboardStatsResult,
  PersonaReportingStat,
  StatisticsTrendDatum,
} from "../server/statistics-data";
import type {
  StatisticsComplianceSummary,
  StatisticsDepartmentSummary,
  StatisticsPersonaSummary,
  StatisticsReportData,
  StatisticsReportFilters,
  StatisticsTrendPoint,
} from "../../components/statistics/StatisticsReportsDashboard";

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(value);
}

function formatPercent(value: number) {
  return `${value}%`;
}

function formatDelta(current: number, previous: number) {
  if (previous === 0) {
    return current === 0 ? "0%" : "+100%";
  }

  const delta = ((current - previous) / previous) * 100;
  const rounded = Math.round(delta * 10) / 10;
  const prefix = rounded > 0 ? "+" : "";
  return `${prefix}${rounded}%`;
}

function personaDescription(key: StatisticsPersonaSummary["key"]) {
  switch (key) {
    case "provider":
      return "Clinical throughput, appointment execution, and care follow-up.";
    case "facilities":
      return "Maintenance, housekeeping, and physical operations response.";
    case "fulfillment":
      return "Pharmacy, diagnostic, and service queue operations.";
    default:
      return "Staff orchestration, administrative reviews, and operational control.";
  }
}

function personaStatus(persona: PersonaReportingStat) {
  if (persona.backlog > persona.workload / 2) {
    return "Watch";
  }

  if (persona.serviceLevel >= 92) {
    return "Healthy";
  }

  return "Stable";
}

function personaHighlight(persona: PersonaReportingStat) {
  if (persona.backlog > 0) {
    return `${persona.backlog} items need attention to restore flow.`;
  }

  return "Current workload is within expected operating range.";
}

function tailSeries(series: StatisticsTrendDatum[], dateRange: string) {
  const limit = dateRange === "7d" ? 7 : dateRange === "30d" ? 30 : 90;
  return series.slice(-Math.min(limit, series.length));
}

function mergeTrends(
  appointments: StatisticsTrendDatum[],
  tasks: StatisticsTrendDatum[],
  revenue: StatisticsTrendDatum[],
): StatisticsTrendPoint[] {
  const merged = new Map<string, StatisticsTrendPoint>();

  const ensurePoint = (entry: StatisticsTrendDatum) => {
    const existing = merged.get(entry.date);
    if (existing) {
      return existing;
    }

    const point: StatisticsTrendPoint = {
      label: entry.label,
      appointments: 0,
      tasks: 0,
      revenue: 0,
      occupancy: 0,
    };
    merged.set(entry.date, point);
    return point;
  };

  for (const entry of appointments) {
    ensurePoint(entry).appointments = entry.value;
  }

  for (const entry of tasks) {
    ensurePoint(entry).tasks = entry.value;
  }

  for (const entry of revenue) {
    ensurePoint(entry).revenue = entry.value;
  }

  return Array.from(merged.entries())
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([, point]) => ({
      ...point,
      occupancy: Math.min(100, point.appointments * 4 + point.tasks * 2),
    }));
}

function buildComplianceSummary(
  data: DashboardStatsResult["compliance"],
): StatisticsComplianceSummary {
  const issueCounts = new Map<string, number>();

  for (const item of data.items) {
    issueCounts.set(item.category, (issueCounts.get(item.category) ?? 0) + 1);
  }

  const topIssues = Array.from(issueCounts.entries())
    .sort((left, right) => right[1] - left[1])
    .slice(0, 3)
    .map(([label, value]) => ({ label, value }));

  return {
    compliant: data.compliant,
    nonCompliant: data.nonCompliant,
    pending: data.pending,
    dueSoon: data.dueSoon,
    critical: data.critical,
    topIssues,
  };
}

export function buildStatisticsReportData(
  source: DashboardStatsResult,
  filters: StatisticsReportFilters,
): StatisticsReportData {
  const appointments = tailSeries(source.trends.appointments, filters.dateRange);
  const tasks = tailSeries(source.trends.tasks, filters.dateRange);
  const revenue = tailSeries(source.trends.revenue, filters.dateRange);
  const mergedTrends = mergeTrends(appointments, tasks, revenue);
  const previousAppointments = mergedTrends.at(-2)?.appointments ?? 0;
  const currentAppointments =
    mergedTrends.at(-1)?.appointments ?? source.overview.appointmentsTodayCount;
  const previousTasks = mergedTrends.at(-2)?.tasks ?? 0;
  const currentTasks = mergedTrends.at(-1)?.tasks ?? source.overview.openTaskCount;
  const previousRevenue = mergedTrends.at(-2)?.revenue ?? 0;
  const currentRevenue = mergedTrends.at(-1)?.revenue ?? source.financial.paidRevenue;

  const personas = source.personas
    .filter((persona) => filters.persona === "all" || persona.key === filters.persona)
    .map<StatisticsPersonaSummary>((persona) => ({
      key: persona.key,
      label: persona.label,
      description: personaDescription(persona.key),
      workload: persona.workload,
      throughput: persona.throughput,
      backlog: persona.backlog,
      sla: formatPercent(persona.serviceLevel),
      status: personaStatus(persona),
      highlight: personaHighlight(persona),
      metrics: [
        { label: "Members", value: formatNumber(persona.members) },
        { label: "Service level", value: formatPercent(persona.serviceLevel) },
      ],
    }));

  const departments = source.departments
    .filter(
      (department) =>
        filters.department === "All departments" || department.name === filters.department,
    )
    .map<StatisticsDepartmentSummary>((department) => ({
      id: department.id,
      name: department.name,
      code: department.code,
      occupancy: department.occupancy,
      staffCount: department.staffCount,
      patientLoad: department.patientLoad,
      revenue: department.revenue,
      complianceRisk: department.complianceRisk,
      trend: department.appointmentCount > 0 ? `+${department.appointmentCount}` : "0",
    }));

  return {
    generatedAt: source.generatedAt,
    warning: source.warning,
    overview: {
      kpis: [
        {
          label: "Total patients",
          value: formatNumber(source.overview.patientCount),
          delta: formatDelta(currentAppointments, previousAppointments),
          trend: currentAppointments >= previousAppointments ? "up" : "down",
          note: "Active tenant patient records",
        },
        {
          label: "Appointments today",
          value: formatNumber(source.overview.appointmentsTodayCount),
          delta: formatDelta(currentAppointments, previousAppointments),
          trend: currentAppointments >= previousAppointments ? "up" : "down",
          note: "Scheduled and confirmed appointments",
        },
        {
          label: "Open tasks",
          value: formatNumber(source.overview.openTaskCount),
          delta: formatDelta(currentTasks, previousTasks),
          trend: currentTasks <= previousTasks ? "down" : "up",
          note: "Pending and in-progress operational tasks",
        },
        {
          label: "Collection rate",
          value: formatPercent(source.financial.collectionRate),
          delta: formatDelta(currentRevenue, previousRevenue),
          trend: currentRevenue >= previousRevenue ? "up" : "down",
          note: "Paid share of invoice value this month",
        },
      ],
      trends: mergedTrends,
      alerts: [
        { label: "Critical compliance items", value: source.compliance.critical },
        { label: "Open operational alerts", value: source.overview.alertCount },
      ],
    },
    personas,
    departments,
    financial: {
      paidRevenue: source.financial.paidRevenue,
      pendingRevenue: source.financial.pendingRevenue,
      overdueInvoices: source.financial.overdueInvoiceCount,
      averageInvoiceValue: source.financial.averageInvoiceValue,
      collectionRate: source.financial.collectionRate,
      topOutstanding: [
        { label: "Pending invoices", value: source.financial.pendingRevenue },
        { label: "Overdue invoices", value: source.financial.overdueRevenue },
      ],
    },
    compliance: buildComplianceSummary(source.compliance),
  };
}

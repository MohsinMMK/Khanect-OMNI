import { describe, expect, it } from "vite-plus/test";
import { buildStatisticsCsv } from "./export";
import type {
  StatisticsReportData,
  StatisticsReportFilters,
} from "../../components/statistics/StatisticsReportsDashboard";

const data: StatisticsReportData = {
  generatedAt: "2026-04-06T08:30:00.000Z",
  warning: null,
  overview: {
    kpis: [
      { label: "Total patients", value: "120", delta: "+10%", trend: "up", note: "Tenant records" },
    ],
    trends: [{ label: "Mon", appointments: 10, tasks: 4, revenue: 1000, occupancy: 65 }],
    alerts: [{ label: "Critical compliance items", value: 2 }],
  },
  personas: [
    {
      key: "admin",
      label: "Admin",
      description: "Ops",
      workload: 5,
      throughput: 4,
      backlog: 1,
      sla: "80%",
      status: "Stable",
      highlight: "Routine flow",
      metrics: [{ label: "Members", value: "2" }],
    },
  ],
  departments: [
    {
      id: "dep-1",
      name: "Emergency",
      code: "ER",
      occupancy: 88,
      staffCount: 12,
      patientLoad: 40,
      revenue: null,
      complianceRisk: null,
      trend: "+4",
    },
  ],
  financial: {
    paidRevenue: 1000,
    pendingRevenue: 500,
    overdueInvoices: 2,
    averageInvoiceValue: 250,
    collectionRate: 67,
    topOutstanding: [{ label: "Pending invoices", value: 500 }],
  },
  compliance: {
    compliant: 4,
    nonCompliant: 1,
    pending: 2,
    dueSoon: 1,
    critical: 1,
    topIssues: [{ label: "Consent", value: 1 }],
  },
};

const filters: StatisticsReportFilters = {
  dateRange: "30d",
  persona: "all",
  department: "All departments",
};

describe("buildStatisticsCsv", () => {
  it("serializes report sections into CSV and preserves unavailable department metrics", () => {
    const csv = buildStatisticsCsv(data, filters);

    expect(csv).toContain('"Statistics & Reports Export"');
    expect(csv).toContain('"Overview KPIs"');
    expect(csv).toContain('"Departments"');
    expect(csv).toContain('"Emergency","ER","88","12","40","Unavailable","Unavailable","+4"');
    expect(csv).toContain('"Financial Summary"');
  });
});

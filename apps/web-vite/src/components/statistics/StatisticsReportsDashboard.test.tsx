import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { createRechartsMock } from "@/test/mocks/recharts";

vi.mock("recharts", () => createRechartsMock());

// Lightweight Select mock to avoid heavy Radix UI rendering in tests
vi.mock("@khanect/ui", async () => {
  const actual = await vi.importActual<Record<string, unknown>>("@khanect/ui");
  return {
    ...actual,
    Select: ({ value, onValueChange, children }: { value?: string; onValueChange?: (v: string) => void; children?: React.ReactNode }) => {
      let ariaLabel = "";
      React.Children.forEach(children, (child) => {
        if (React.isValidElement(child) && (child.props as Record<string, unknown>)?.["aria-label"]) {
          ariaLabel = String((child.props as Record<string, unknown>)["aria-label"]);
        }
      });
      const options: Record<string, string> = {
        "30d": "Last 30 days",
        "7d": "Last 7 days",
        provider: "Provider",
        all: "All personas",
        Cardiology: "Cardiology",
        "All departments": "All departments",
      };
      return (
        <div data-testid="select-mock" data-value={value}>
          <select
            value={value}
            onChange={(e) => onValueChange?.(e.target.value)}
            aria-label={ariaLabel || undefined}
          >
            {Object.entries(options).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          {children}
        </div>
      );
    },
    SelectTrigger: ({ children, ...props }: { children?: React.ReactNode }) => <button type="button" {...props}>{children}</button>,
    SelectContent: () => null,
    SelectItem: () => null,
    SelectValue: () => null,
    SelectGroup: () => null,
  };
});

import {
  StatisticsReportsDashboard,
  type StatisticsReportData,
  type StatisticsReportHistoryItem,
  type StatisticsReportFilters,
} from "./StatisticsReportsDashboard";

const reportData: StatisticsReportData = {
  generatedAt: "2026-04-06T08:30:00.000Z",
  warning: "Some reporting data could not be loaded.",
  overview: {
    kpis: [
      { label: "Total patients", value: "1,284", delta: "+12%", trend: "up", note: "Active tenant records" },
      { label: "Appointments today", value: "92", delta: "+5%", trend: "up", note: "Confirmed and scheduled" },
      { label: "Open tasks", value: "18", delta: "-3", trend: "down", note: "Work-in-progress queue" },
      { label: "Collection rate", value: "84%", delta: "+1.2%", trend: "up", note: "Paid invoice share" },
    ],
    trends: [
      { label: "Mon", appointments: 52, tasks: 18, revenue: 42000, occupancy: 68 },
      { label: "Tue", appointments: 60, tasks: 20, revenue: 48000, occupancy: 71 },
    ],
    alerts: [
      { label: "Critical compliance items", value: 2 },
      { label: "Departments above 80%", value: 3 },
    ],
  },
  personas: [
    {
      key: "provider",
      label: "Provider",
      description: "Clinical schedules, patient throughput, and care follow-up",
      workload: 38,
      throughput: 31,
      backlog: 7,
      sla: "88%",
      status: "Watch",
      highlight: "Follow-up backlog increased",
      metrics: [
        { label: "Visits", value: "31" },
        { label: "No-shows", value: "4" },
      ],
    },
  ],
  departments: [
    {
      id: "dept-1",
      name: "Cardiology",
      code: "CAR",
      occupancy: 84,
      staffCount: 18,
      patientLoad: 112,
      revenue: null,
      complianceRisk: null,
      trend: "+8%",
    },
    {
      id: "dept-2",
      name: "Emergency",
      code: "ER",
      occupancy: 91,
      staffCount: 28,
      patientLoad: 164,
      revenue: null,
      complianceRisk: null,
      trend: "+12%",
    },
  ],
  financial: {
    paidRevenue: 2450000,
    pendingRevenue: 820000,
    overdueInvoices: 13,
    averageInvoiceValue: 18650,
    collectionRate: 84,
    topOutstanding: [
      { label: "Insurance claims", value: 420000 },
    ],
  },
  compliance: {
    compliant: 168,
    nonCompliant: 7,
    pending: 12,
    dueSoon: 9,
    critical: 2,
    topIssues: [
      { label: "Consent renewals", value: 5 },
    ],
  },
};

const filters: StatisticsReportFilters = {
  dateRange: "30d",
  persona: "provider",
  department: "Cardiology",
};

const exportHistory: StatisticsReportHistoryItem[] = [
  {
    id: "export-1",
    reportType: "statistics",
    format: "csv",
    generatedAt: "2026-04-06T09:00:00.000Z",
    generatedBy: "user-1",
    periodLabel: "Last 30 days",
    fileSize: 2048,
  },
];

describe("StatisticsReportsDashboard", () => {
  it("renders the reporting hub sections and actions", async () => {
    const user = userEvent.setup();

    render(
      <StatisticsReportsDashboard
        data={reportData}
        filters={filters}
        exportHistory={exportHistory}
        onFiltersChange={vi.fn()}
        onRefresh={vi.fn()}
        onExport={vi.fn()}
      />,
    );

    expect(screen.getByText("Statistics & Reports")).toBeInTheDocument();
    expect(screen.getByText("Date range")).toBeInTheDocument();
    expect(screen.getByText("Persona")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Department" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Refresh" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Export" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Overview" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Personas" })).toBeInTheDocument();
    expect(screen.getByText("Some reporting data could not be loaded.")).toBeInTheDocument();
    expect(screen.getByText("Total patients")).toBeInTheDocument();
    expect(screen.getByText("Recent exports")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /show history/i }));
    expect(screen.getAllByText("Last 30 days")[0]).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Personas" }));
    expect(screen.getByRole("heading", { name: "Operational Personas", level: 2 })).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Departments" }));
    expect(screen.getByRole("heading", { name: "Departments", level: 2 })).toBeInTheDocument();
    const departmentTable = screen.getByRole("table");
    expect(within(departmentTable).getByText("Cardiology")).toBeInTheDocument();
    expect(within(departmentTable).getByText("Emergency")).toBeInTheDocument();
    expect(within(departmentTable).getAllByText("Unavailable").length).toBeGreaterThan(0);

    await user.click(screen.getByRole("tab", { name: "Finance" }));
    expect(screen.getByRole("heading", { name: "Financial & compliance", level: 2 })).toBeInTheDocument();
  }, 30000);

  it("shows empty states when a section has no rows", async () => {
    const user = userEvent.setup();

    render(
      <StatisticsReportsDashboard
        data={{
          ...reportData,
          personas: [],
          departments: [],
          overview: { ...reportData.overview, alerts: [] },
        }}
        filters={filters}
      />,
    );

    await user.click(screen.getByRole("tab", { name: "Personas" }));
    expect(screen.getByText("No persona data available")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Departments" }));
    expect(screen.getByText("No department data available")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /show history/i }));
    expect(screen.getByText("No exports recorded yet")).toBeInTheDocument();
  }, 30000);

  it("calls the action handlers and propagates filter changes", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    const onRefresh = vi.fn();
    const onExport = vi.fn();

    render(
      <StatisticsReportsDashboard
        data={reportData}
        filters={filters}
        onFiltersChange={onFiltersChange}
        onRefresh={onRefresh}
        onExport={onExport}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Refresh" }));
    await user.click(screen.getByRole("button", { name: "Export" }));

    expect(onRefresh).toHaveBeenCalledTimes(1);
    expect(onExport).toHaveBeenCalledTimes(1);

    await user.selectOptions(screen.getByRole("combobox", { name: "Date range" }), "7d");
    await user.selectOptions(screen.getByRole("combobox", { name: "Persona" }), "all");
    await user.selectOptions(screen.getByRole("combobox", { name: "Department" }), "All departments");

    expect(onFiltersChange).toHaveBeenNthCalledWith(1, {
      ...filters,
      dateRange: "7d",
    });
    expect(onFiltersChange).toHaveBeenNthCalledWith(2, {
      ...filters,
      persona: "all",
    });
    expect(onFiltersChange).toHaveBeenNthCalledWith(3, {
      ...filters,
      department: "All departments",
    });
  }, 30000);
});

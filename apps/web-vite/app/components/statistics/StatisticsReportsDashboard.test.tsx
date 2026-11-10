import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { createRechartsMock } from "@/test/mocks/recharts";

vi.mock("recharts", () => createRechartsMock());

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
      {
        label: "Total patients",
        value: "1,284",
        delta: "+12%",
        trend: "up",
        note: "Active tenant records",
      },
      {
        label: "Appointments today",
        value: "92",
        delta: "+5%",
        trend: "up",
        note: "Confirmed and scheduled",
      },
      {
        label: "Open tasks",
        value: "18",
        delta: "-3",
        trend: "down",
        note: "Work-in-progress queue",
      },
      {
        label: "Collection rate",
        value: "84%",
        delta: "+1.2%",
        trend: "up",
        note: "Paid invoice share",
      },
    ],
    trends: [
      { label: "Mon", appointments: 52, tasks: 18, revenue: 42000, occupancy: 68 },
      { label: "Tue", appointments: 60, tasks: 20, revenue: 48000, occupancy: 71 },
      { label: "Wed", appointments: 73, tasks: 16, revenue: 51000, occupancy: 74 },
      { label: "Thu", appointments: 69, tasks: 14, revenue: 53000, occupancy: 76 },
    ],
    alerts: [
      { label: "Critical compliance items", value: 2 },
      { label: "Departments above 80%", value: 3 },
    ],
  },
  personas: [
    {
      key: "admin",
      label: "Admin",
      description: "Platform coordination, settings, and staff orchestration",
      workload: 24,
      throughput: 19,
      backlog: 5,
      sla: "94%",
      status: "Healthy",
      highlight: "Policy changes reviewed",
      metrics: [
        { label: "Reviews", value: "14" },
        { label: "Approvals", value: "9" },
      ],
    },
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
    {
      key: "facilities",
      label: "Facilities",
      description: "Housekeeping, maintenance, and location response work",
      workload: 16,
      throughput: 13,
      backlog: 3,
      sla: "91%",
      status: "Stable",
      highlight: "Routine tasks on pace",
      metrics: [
        { label: "Completed", value: "13" },
        { label: "Open jobs", value: "3" },
      ],
    },
    {
      key: "fulfillment",
      label: "Fulfillment",
      description: "Pharmacy, lab, and service queue operations",
      workload: 22,
      throughput: 20,
      backlog: 2,
      sla: "96%",
      status: "Healthy",
      highlight: "Queue within target",
      metrics: [
        { label: "Orders", value: "20" },
        { label: "Escalations", value: "1" },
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
      { label: "Corporate billing", value: 205000 },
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
      { label: "ABDM verification", value: 4 },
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
  it("renders the reporting hub header and filters", () => {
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
  });

  it("toggles export history", async () => {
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

    await user.click(screen.getByRole("button", { name: /show history/i }));
    expect(screen.getAllByText("Last 30 days").length).toBeGreaterThanOrEqual(1);
  });

  it("switches to the Personas tab", async () => {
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

    await user.click(screen.getByRole("tab", { name: "Personas" }));
    expect(
      screen.getByRole("heading", { name: "Operational Personas", level: 2 }),
    ).toBeInTheDocument();
  });

  it("switches to the Departments tab", async () => {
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

    await user.click(screen.getByRole("tab", { name: "Departments" }));
    expect(screen.getByRole("heading", { name: "Departments", level: 2 })).toBeInTheDocument();
    const departmentTable = screen.getByRole("table");
    expect(within(departmentTable).getByText("Cardiology")).toBeInTheDocument();
    expect(within(departmentTable).getByText("Emergency")).toBeInTheDocument();
    expect(within(departmentTable).getAllByText("Unavailable").length).toBeGreaterThan(0);
  });

  it("switches to the Finance tab", async () => {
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

    await user.click(screen.getByRole("tab", { name: "Finance" }));
    expect(
      screen.getByRole("heading", { name: "Financial & compliance", level: 2 }),
    ).toBeInTheDocument();
  });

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
  });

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
    expect(onFiltersChange).not.toHaveBeenCalled();
  });

  it("shows option labels rather than raw values in the filter triggers", () => {
    render(
      <StatisticsReportsDashboard data={reportData} filters={filters} onFiltersChange={vi.fn()} />,
    );

    expect(screen.getByRole("combobox", { name: "Date range" })).toHaveTextContent("Last 30 days");
    expect(screen.getByRole("combobox", { name: "Persona" })).toHaveTextContent("Provider");
    expect(screen.getByRole("combobox", { name: "Department" })).toHaveTextContent("Cardiology");
  });

  it("shows the 'all' option labels when no persona or department is selected", () => {
    render(
      <StatisticsReportsDashboard
        data={reportData}
        filters={{ dateRange: "7d", persona: "all", department: "All departments" }}
        onFiltersChange={vi.fn()}
      />,
    );

    expect(screen.getByRole("combobox", { name: "Date range" })).toHaveTextContent("Last 7 days");
    expect(screen.getByRole("combobox", { name: "Persona" })).toHaveTextContent("All personas");
    expect(screen.getByRole("combobox", { name: "Department" })).toHaveTextContent(
      "All departments",
    );
  });

  it("propagates a date range selection with the option value", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();

    render(
      <StatisticsReportsDashboard
        data={reportData}
        filters={filters}
        onFiltersChange={onFiltersChange}
      />,
    );

    await user.click(screen.getByRole("combobox", { name: "Date range" }));
    await user.click(await screen.findByRole("option", { name: "Last 90 days" }));

    expect(onFiltersChange).toHaveBeenCalledWith({ ...filters, dateRange: "90d" });
  });
});

describe("StatisticsReportsDashboard coss composition", () => {
  it("labels the filters with coss FieldLabel instead of uppercase micro-labels", () => {
    render(<StatisticsReportsDashboard data={reportData} filters={filters} />);

    for (const name of ["Date range", "Persona", "Department"]) {
      const label = screen.getByText(name, { selector: '[data-slot="field-label"]' });
      expect(label.className).not.toMatch(/uppercase|tracking-/);
    }
  });

  it("puts recent exports in a coss Card with a Button trigger in CardAction and Frame panels", async () => {
    const user = userEvent.setup();
    render(<StatisticsReportsDashboard data={reportData} filters={filters} exportHistory={exportHistory} />);

    const trigger = screen.getByRole("button", { name: /show history/i });
    // coss Button rendered as the Collapsible trigger, in the Card header action slot.
    expect(trigger).toHaveAttribute("data-slot", "collapsible-trigger");
    expect(trigger.closest('[data-slot="card-action"]')).not.toBeNull();
    expect(screen.getByText("Recent exports").closest('[data-slot="card"]')).not.toBeNull();

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const period = screen
      .getAllByText("Last 30 days")
      .find((el) => el.closest('[data-slot="frame-panel"]'));
    expect(period).toBeDefined();
  });

  it("lists attention items, balances and issues as coss Frame panels", async () => {
    const user = userEvent.setup();
    render(<StatisticsReportsDashboard data={reportData} filters={filters} />);

    expect(screen.getByText("Critical compliance items").closest('[data-slot="frame-panel"]')).not.toBeNull();

    await user.click(screen.getByRole("tab", { name: "Finance" }));
    for (const label of ["Insurance claims", "Consent renewals", "Paid", "Overdue invoices"]) {
      const panel = screen.getByText(label).closest('[data-slot="frame-panel"]');
      expect(panel).not.toBeNull();
    }
    const paid = screen.getByText("Paid");
    expect(paid.className).not.toMatch(/uppercase|tracking-/);
  });

  it("shows persona metrics in Frame panels and empty sections in coss Empty", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<StatisticsReportsDashboard data={reportData} filters={filters} />);

    await user.click(screen.getByRole("tab", { name: "Personas" }));
    expect(screen.getByText("Reviews").closest('[data-slot="frame-panel"]')).not.toBeNull();
    expect(screen.getByText("Policy changes reviewed").closest('[data-slot="frame-panel"]')).not.toBeNull();
    unmount();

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
    expect(screen.getByText("No alerting signals for this slice.").closest('[data-slot="empty"]')).not.toBeNull();
    await user.click(screen.getByRole("tab", { name: "Personas" }));
    expect(screen.getByText("No persona data available").closest('[data-slot="empty"]')).not.toBeNull();
    await user.click(screen.getByRole("tab", { name: "Departments" }));
    expect(screen.getByText("No department data available").closest('[data-slot="empty"]')).not.toBeNull();
  });

  it("shows the departments in a coss card table", async () => {
    const user = userEvent.setup();
    render(<StatisticsReportsDashboard data={reportData} filters={filters} />);

    await user.click(screen.getByRole("tab", { name: "Departments" }));
    const container = screen.getByRole("table").closest('[data-slot="table-container"]');
    expect(container).toHaveAttribute("data-variant", "card");
    expect(container!.closest('[data-slot="card-frame"]')).not.toBeNull();
  });
});

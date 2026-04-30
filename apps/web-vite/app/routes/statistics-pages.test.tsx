import type { AnchorHTMLAttributes } from "react";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { renderWithProviders, screen } from "@/test/utils";
import { createRechartsMock } from "@/test/mocks/recharts";

vi.mock("recharts", () => createRechartsMock());

vi.mock("@tanstack/react-query", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-query")>("@tanstack/react-query");
  return {
    ...actual,
    useQuery: vi.fn(),
    useQueryClient: vi.fn(),
    useSuspenseQuery: vi.fn(),
  };
});

vi.mock("@tanstack/react-router", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return {
    ...actual,
    createLazyFileRoute: vi.fn(() => () => ({})),
    Link: ({ children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) => (
      <a {...props}>{children}</a>
    ),
  };
});

vi.mock("../lib/statistics/export", () => ({
  downloadStatisticsFile: vi.fn(),
}));

import { useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { downloadStatisticsFile } from "../lib/statistics/export";
import { StatisticsPage } from "./_authenticated._admin.statistics.lazy";
import type { DashboardStatsResult } from "../lib/server/statistics-data";
import { exportStatisticsReportServerFn } from "../lib/server-fns/statistics";

vi.mock("../lib/server-fns/statistics", async () => {
  const actual = await vi.importActual<typeof import("../lib/server-fns/statistics")>(
    "../lib/server-fns/statistics",
  );
  return {
    ...actual,
    exportStatisticsReportServerFn: vi.fn(),
  };
});

const reportingData: DashboardStatsResult = {
  generatedAt: "2026-04-06T08:30:00.000Z",
  warning: null,
  overview: {
    patientCount: 120,
    appointmentsTodayCount: 18,
    staffCount: 42,
    revenueThisMonth: 245000,
    openTaskCount: 12,
    alertCount: 3,
    fulfillmentQueueCount: 6,
    occupancyCount: 25,
    occupiedBeds: 18,
    availableBeds: 7,
  },
  charts: {
    monthlyAdmissions: [],
    departmentOccupancy: [],
    waitTimes: { "this-week": [], "last-week": [], "last-month": [] },
    departmentRevenue: [],
  },
  personas: [
    {
      key: "admin",
      label: "Admin",
      members: 4,
      workload: 6,
      throughput: 5,
      backlog: 1,
      serviceLevel: 83,
    },
    {
      key: "provider",
      label: "Provider",
      members: 8,
      workload: 18,
      throughput: 15,
      backlog: 3,
      serviceLevel: 83,
    },
    {
      key: "facilities",
      label: "Facilities",
      members: 5,
      workload: 7,
      throughput: 6,
      backlog: 1,
      serviceLevel: 86,
    },
    {
      key: "fulfillment",
      label: "Fulfillment",
      members: 4,
      workload: 9,
      throughput: 8,
      backlog: 1,
      serviceLevel: 89,
    },
  ],
  departments: [
    {
      id: "dep-1",
      name: "Emergency",
      code: "ER",
      description: null,
      staffCount: 12,
      appointmentCount: 20,
      patientLoad: 20,
      occupancy: 95,
      revenue: null,
      complianceRisk: null,
    },
  ],
  financial: {
    paidRevenue: 245000,
    pendingRevenue: 64000,
    overdueRevenue: 12000,
    overdueInvoiceCount: 4,
    averageInvoiceValue: 12000,
    collectionRate: 75,
  },
  compliance: {
    total: 7,
    compliant: 4,
    nonCompliant: 1,
    pending: 2,
    dueSoon: 2,
    critical: 1,
    items: [
      {
        id: "comp-1",
        category: "DPDP",
        title: "Consent review",
        description: null,
        status: "non_compliant",
        lastChecked: "2026-04-05T00:00:00.000Z",
        dueDate: "2026-04-08T00:00:00.000Z",
      },
    ],
  },
  trends: {
    appointments: [{ date: "2026-04-05", label: "Apr 5", value: 15 }],
    revenue: [{ date: "2026-04-05", label: "Apr 5", value: 24000 }],
    tasks: [{ date: "2026-04-05", label: "Apr 5", value: 9 }],
  },
};

describe("statistics page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useSuspenseQuery).mockReturnValue({ data: reportingData } as ReturnType<
      typeof useSuspenseQuery
    >);

    // useQuery is called twice: first for statisticsOverviewQueryOptions, second for reportHistoryQueryOptions
    let useQueryCallCount = 0;
    vi.mocked(useQuery).mockImplementation(() => {
      useQueryCallCount++;
      if (useQueryCallCount % 2 === 1) {
        return { data: reportingData } as ReturnType<typeof useQuery>;
      }
      return {
        data: [
          {
            id: "history-1",
            reportType: "statistics",
            format: "csv",
            generatedAt: "2026-04-06T09:00:00.000Z",
            generatedBy: "user-1",
            fileSize: 128,
            periodLabel: "Last 30 days",
          },
        ],
      } as ReturnType<typeof useQuery>;
    });
    vi.mocked(useQueryClient).mockReturnValue({
      invalidateQueries: vi.fn().mockResolvedValue(undefined),
    } as unknown as ReturnType<typeof useQueryClient>);
    vi.mocked(exportStatisticsReportServerFn).mockResolvedValue({
      csv: "header\nrow",
      filename: "statistics-report-2026-04-06.csv",
      history: {
        id: "history-1",
        reportType: "statistics",
        format: "csv",
        generatedAt: "2026-04-06T09:00:00.000Z",
        generatedBy: "user-1",
        fileSize: 128,
        periodLabel: "Last 30 days",
      },
    });
  });

  it("renders the statistics page with executive insight cards and exports the current report", async () => {
    const { user } = renderWithProviders(<StatisticsPage />);

    expect(screen.getAllByText("Statistics & Reports").length).toBeGreaterThanOrEqual(1);

    // Executive insight strip (labels may also appear in the dashboard, so use getAllByText)
    expect(screen.getAllByText(/collection rate/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/operational risk/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/service pressure/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("75%").length).toBeGreaterThanOrEqual(1);

    // Export flow
    await user.click(screen.getByRole("button", { name: "Export" }));

    expect(exportStatisticsReportServerFn).toHaveBeenCalledTimes(1);
    expect(downloadStatisticsFile).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Recent exports")).toBeInTheDocument();
  }, 15000);
});

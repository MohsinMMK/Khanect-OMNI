import { describe, expect, it, vi } from "vite-plus/test";
import { QueryClient } from "@tanstack/react-query";

vi.mock("./server-fns/statistics", () => ({
  statisticsOverviewQueryOptions: {
    queryKey: ["statistics", "overview"],
    queryFn: async () => ({ overview: {} }),
  },
  reportHistoryQueryOptions: {
    queryKey: ["statistics", "history"],
    queryFn: async () => [],
  },
}));

vi.mock("./server-fns/compliance", () => ({
  complianceListQueryOptions: {
    queryKey: ["compliance", "list"],
    queryFn: async () => ({ items: [] }),
  },
}));

vi.mock("./server-fns/billing", () => ({
  billingListQueryOptions: {
    queryKey: ["billing", "list"],
    queryFn: async () => ({ invoices: [] }),
  },
}));

vi.mock("./server-fns/documents", () => ({
  documentsListQueryOptions: {
    queryKey: ["documents", "list"],
    queryFn: async () => ({ documents: [] }),
  },
}));

vi.mock("./server-fns/analytics", () => ({
  bedOccupancyForecastQueryOptions: {
    queryKey: ["analytics", "bed-occupancy-forecast"],
    queryFn: async () => ({}),
  },
  revenueLeakageQueryOptions: {
    queryKey: ["analytics", "revenue-leakage"],
    queryFn: async () => ({}),
  },
  voiceEscalationMetricsQueryOptions: {
    queryKey: ["analytics", "voice-escalation"],
    queryFn: async () => ({}),
  },
}));

vi.mock("./admin-table-queries", () => ({
  adminPatientsListQuery: () => ({
    queryKey: ["patients", "list"],
    queryFn: async () => ({ patients: [] }),
  }),
  adminStaffListQuery: () => ({
    queryKey: ["staff", "list"],
    queryFn: async () => ({ staff: [] }),
  }),
  adminScheduleWindowQuery: () => ({
    queryKey: ["schedule", "window"],
    queryFn: async () => ({ appointments: [] }),
  }),
  adminTasksListQuery: () => ({
    queryKey: ["tasks", "list"],
    queryFn: async () => ({ tasks: [] }),
  }),
}));

import {
  prefetchAdminAiInsights,
  prefetchAdminBilling,
  prefetchAdminCompliance,
  prefetchAdminDashboardStats,
  prefetchAdminDocuments,
  prefetchAdminPatients,
  prefetchAdminSchedule,
  prefetchAdminStaff,
  prefetchAdminStatistics,
  prefetchAdminTasks,
} from "./admin-route-prefetch";

describe("admin route prefetch helpers", () => {
  it("prefetches dashboard statistics", async () => {
    const queryClient = new QueryClient();
    const spy = vi.spyOn(queryClient, "ensureQueryData");
    await prefetchAdminDashboardStats(queryClient);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("prefetches statistics overview and history", async () => {
    const queryClient = new QueryClient();
    const spy = vi.spyOn(queryClient, "ensureQueryData");
    await prefetchAdminStatistics(queryClient);
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it("prefetches compliance, billing, and documents lists", async () => {
    const queryClient = new QueryClient();
    const spy = vi.spyOn(queryClient, "ensureQueryData");
    await prefetchAdminCompliance(queryClient);
    await prefetchAdminBilling(queryClient);
    await prefetchAdminDocuments(queryClient);
    expect(spy).toHaveBeenCalledTimes(3);
  });

  it("prefetches patients, staff, schedule, and tasks", async () => {
    const queryClient = new QueryClient();
    const spy = vi.spyOn(queryClient, "ensureQueryData");
    await prefetchAdminPatients(queryClient);
    await prefetchAdminStaff(queryClient);
    await prefetchAdminSchedule(queryClient);
    await prefetchAdminTasks(queryClient);
    expect(spy).toHaveBeenCalledTimes(4);
  });

  it("prefetches all ai insights analytics queries", async () => {
    const queryClient = new QueryClient();
    const spy = vi.spyOn(queryClient, "ensureQueryData");
    await prefetchAdminAiInsights(queryClient);
    expect(spy).toHaveBeenCalledTimes(3);
  });
});
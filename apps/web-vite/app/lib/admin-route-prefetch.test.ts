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

import {
  prefetchAdminBilling,
  prefetchAdminCompliance,
  prefetchAdminDashboardStats,
  prefetchAdminDocuments,
  prefetchAdminStatistics,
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
});
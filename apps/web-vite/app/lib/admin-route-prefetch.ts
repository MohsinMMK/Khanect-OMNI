import type { QueryClient } from "@tanstack/react-query";
import {
  reportHistoryQueryOptions,
  statisticsOverviewQueryOptions,
} from "./server-fns/statistics";
import { complianceListQueryOptions } from "./server-fns/compliance";
import { billingListQueryOptions } from "./server-fns/billing";
import { documentsListQueryOptions } from "./server-fns/documents";

export async function prefetchAdminDashboardStats(queryClient: QueryClient) {
  await queryClient.ensureQueryData(statisticsOverviewQueryOptions);
}

export async function prefetchAdminStatistics(queryClient: QueryClient) {
  await Promise.all([
    queryClient.ensureQueryData(statisticsOverviewQueryOptions),
    queryClient.ensureQueryData(reportHistoryQueryOptions),
  ]);
}

export async function prefetchAdminCompliance(queryClient: QueryClient) {
  await queryClient.ensureQueryData(complianceListQueryOptions);
}

export async function prefetchAdminBilling(queryClient: QueryClient) {
  await queryClient.ensureQueryData(billingListQueryOptions);
}

export async function prefetchAdminDocuments(queryClient: QueryClient) {
  await queryClient.ensureQueryData(documentsListQueryOptions);
}
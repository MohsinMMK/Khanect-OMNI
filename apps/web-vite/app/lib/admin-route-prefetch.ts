import type { QueryClient } from "@tanstack/react-query";
import {
  reportHistoryQueryOptions,
  statisticsOverviewQueryOptions,
} from "./server-fns/statistics";
import { complianceListQueryOptions } from "./server-fns/compliance";
import { billingListQueryOptions } from "./server-fns/billing";
import { documentsListQueryOptions } from "./server-fns/documents";
import {
  bedOccupancyForecastQueryOptions,
  revenueLeakageQueryOptions,
  voiceEscalationMetricsQueryOptions,
} from "./server-fns/analytics";
import {
  type AdminScheduleLocation,
  adminPatientsListQuery,
  adminScheduleWindowQuery,
  adminStaffListQuery,
  adminTasksListQuery,
} from "./admin-table-queries";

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

export async function prefetchAdminPatients(queryClient: QueryClient) {
  await queryClient.ensureQueryData(adminPatientsListQuery());
}

export async function prefetchAdminStaff(queryClient: QueryClient) {
  await queryClient.ensureQueryData(adminStaffListQuery());
}

export async function prefetchAdminSchedule(
  queryClient: QueryClient,
  location: AdminScheduleLocation = {},
) {
  await queryClient.ensureQueryData(adminScheduleWindowQuery(location));
}

export async function prefetchAdminTasks(queryClient: QueryClient) {
  await queryClient.ensureQueryData(adminTasksListQuery());
}

export async function prefetchAdminAiInsights(queryClient: QueryClient) {
  await Promise.all([
    queryClient.ensureQueryData(bedOccupancyForecastQueryOptions),
    queryClient.ensureQueryData(revenueLeakageQueryOptions),
    queryClient.ensureQueryData(voiceEscalationMetricsQueryOptions),
  ]);
}
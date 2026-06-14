/**
 * Tenant-safe facilities server functions for web-vite (TanStack Start).
 *
 * All functions derive tenant scope from middleware context — not from
 * client-supplied parameters.
 */

import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import * as v from "valibot";
import { encoreFetch } from "@/lib/server/encore-fetch";
import {
  FacilitiesJobListInputSchema,
  FacilitiesAlertListInputSchema,
  FacilitiesHistoryListInputSchema,
  type FacilitiesJobListResult,
  type FacilitiesAlertListResult,
  type FacilitiesHistoryListResult,
} from "@khanect/data-layer";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import {
  fetchTenantFacilitiesJobs,
  fetchTenantFacilitiesAlerts,
  fetchTenantFacilitiesHistory,
} from "../server/facilities-data";

type ListResponse<T> = { data: T[] };

export interface FacilitiesHousekeepingRoster {
  id: string;
  staff_name: string;
  designation: string;
  shift: string;
  assigned_floor?: string;
  assigned_wards: string[];
  contact_number?: string;
  status: string;
}

export interface FacilitiesRoomCleaning {
  id: string;
  room_number: string;
  ward?: string;
  cleaning_type: string;
  cleaning_start?: string;
  cleaning_end?: string;
  status: string;
}

export interface FacilitiesInfectionControl {
  id: string;
  room_number: string;
  isolation_type: string;
  cleaning_agent?: string;
  cleaning_date?: string;
  swab_result?: string;
  swab_date?: string;
  status: string;
}

export interface FacilitiesLinenManagement {
  id: string;
  linen_type: string;
  quantity: number;
  ward?: string;
  room_number?: string;
  change_date?: string;
  laundry_status: string;
  status: string;
}

export interface FacilitiesHvacMonitoring {
  id: string;
  zone_name: string;
  temperature?: number;
  humidity?: number;
  air_quality_index?: number;
  filter_status?: string;
  last_serviced?: string;
  next_service_due?: string;
  status: string;
}

const facilitiesReadMiddleware = [
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware({
    action: "facilities.read",
    getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
  }),
];

/**
 * Server function that returns facilities jobs for the current tenant.
 */
export const listFacilitiesJobsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "facilities.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(FacilitiesJobListInputSchema, input))
  .handler(async ({ context, data }): Promise<FacilitiesJobListResult> => {
    const ctx = context as TenantFunctionContext;
    const result = await fetchTenantFacilitiesJobs({
      tenantId: ctx.tenantId,
      profileId: ctx.userId,
      role: ctx.role,
      input: data,
    });
    return { ...result, warning: result.warning ?? undefined };
  });

/**
 * Server function that returns facilities alerts for the current tenant.
 */
export const listFacilitiesAlertsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "facilities.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(FacilitiesAlertListInputSchema, input))
  .handler(async ({ context, data }): Promise<FacilitiesAlertListResult> => {
    const ctx = context as TenantFunctionContext;
    const result = await fetchTenantFacilitiesAlerts({
      tenantId: ctx.tenantId,
      input: data,
    });
    return { ...result, warning: result.warning ?? undefined };
  });

/**
 * Server function that returns facilities history for the current tenant.
 */
export const listFacilitiesHistoryServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "facilities.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(FacilitiesHistoryListInputSchema, input))
  .handler(async ({ context, data }): Promise<FacilitiesHistoryListResult> => {
    const ctx = context as TenantFunctionContext;
    const result = await fetchTenantFacilitiesHistory({
      tenantId: ctx.tenantId,
      profileId: ctx.userId,
      role: ctx.role,
      input: data,
    });
    return { ...result, warning: result.warning ?? undefined };
  });

export const listFacilitiesHousekeepingRosterServerFn = createServerFn({ method: "GET" })
  .middleware(facilitiesReadMiddleware)
  .handler(async (): Promise<ListResponse<FacilitiesHousekeepingRoster>> => {
    return encoreFetch<ListResponse<FacilitiesHousekeepingRoster>>(
      "/inpatient/facilities-housekeeping-roster",
    );
  });

export const listFacilitiesRoomCleaningServerFn = createServerFn({ method: "GET" })
  .middleware(facilitiesReadMiddleware)
  .handler(async (): Promise<ListResponse<FacilitiesRoomCleaning>> => {
    return encoreFetch<ListResponse<FacilitiesRoomCleaning>>(
      "/inpatient/facilities-room-cleaning",
    );
  });

export const listFacilitiesInfectionControlServerFn = createServerFn({ method: "GET" })
  .middleware(facilitiesReadMiddleware)
  .handler(async (): Promise<ListResponse<FacilitiesInfectionControl>> => {
    return encoreFetch<ListResponse<FacilitiesInfectionControl>>(
      "/inpatient/facilities-infection-control",
    );
  });

export const listFacilitiesLinenManagementServerFn = createServerFn({ method: "GET" })
  .middleware(facilitiesReadMiddleware)
  .handler(async (): Promise<ListResponse<FacilitiesLinenManagement>> => {
    return encoreFetch<ListResponse<FacilitiesLinenManagement>>(
      "/inpatient/facilities-linen-management",
    );
  });

export const listFacilitiesHvacMonitoringServerFn = createServerFn({ method: "GET" })
  .middleware(facilitiesReadMiddleware)
  .handler(async (): Promise<ListResponse<FacilitiesHvacMonitoring>> => {
    return encoreFetch<ListResponse<FacilitiesHvacMonitoring>>(
      "/inpatient/facilities-hvac-monitoring",
    );
  });

export const facilitiesOperationsKeys = {
  all: ["facilities-operations"] as const,
  housekeepingRoster: () => [...facilitiesOperationsKeys.all, "housekeeping-roster"] as const,
  roomCleaning: () => [...facilitiesOperationsKeys.all, "room-cleaning"] as const,
  infectionControl: () => [...facilitiesOperationsKeys.all, "infection-control"] as const,
  linenManagement: () => [...facilitiesOperationsKeys.all, "linen-management"] as const,
  hvacMonitoring: () => [...facilitiesOperationsKeys.all, "hvac-monitoring"] as const,
};

export const facilitiesHousekeepingRosterQueryOptions = () =>
  queryOptions({
    queryKey: facilitiesOperationsKeys.housekeepingRoster(),
    queryFn: () => listFacilitiesHousekeepingRosterServerFn(),
    staleTime: 30_000,
  });

export const facilitiesRoomCleaningQueryOptions = () =>
  queryOptions({
    queryKey: facilitiesOperationsKeys.roomCleaning(),
    queryFn: () => listFacilitiesRoomCleaningServerFn(),
    staleTime: 30_000,
  });

export const facilitiesInfectionControlQueryOptions = () =>
  queryOptions({
    queryKey: facilitiesOperationsKeys.infectionControl(),
    queryFn: () => listFacilitiesInfectionControlServerFn(),
    staleTime: 30_000,
  });

export const facilitiesLinenManagementQueryOptions = () =>
  queryOptions({
    queryKey: facilitiesOperationsKeys.linenManagement(),
    queryFn: () => listFacilitiesLinenManagementServerFn(),
    staleTime: 30_000,
  });

export const facilitiesHvacMonitoringQueryOptions = () =>
  queryOptions({
    queryKey: facilitiesOperationsKeys.hvacMonitoring(),
    queryFn: () => listFacilitiesHvacMonitoringServerFn(),
    staleTime: 30_000,
  });

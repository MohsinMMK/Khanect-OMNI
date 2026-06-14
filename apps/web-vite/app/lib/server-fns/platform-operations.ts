/**
 * Tenant-safe platform operations server functions for provider platform routes.
 */

import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { encoreFetch } from "@/lib/server/encore-fetch";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
} from "./middleware";

type ListResponse<T> = { data: T[] };

export interface PlatformServiceHealth {
  id: string;
  service_name: string;
  service_version?: string;
  uptime_percentage?: number;
  avg_response_time_ms?: number;
  error_rate?: number;
  last_checked_at?: string;
  incident_count: number;
  status: string;
}

export interface PlatformAuditLog {
  id: string;
  action: string;
  resource_type?: string;
  resource_id?: string;
  ip_address?: string;
  success?: boolean;
  error_message?: string;
  created_at: string;
}

export interface PlatformAPIGateway {
  id: string;
  gateway_name: string;
  gateway_version?: string;
  endpoint_url?: string;
  auth_type?: string;
  rate_limit_requests: number;
  rate_limit_window_seconds: number;
  timeout_seconds: number;
  retry_count: number;
  status: string;
}

export interface PlatformFeatureFlag {
  id: string;
  flag_name: string;
  flag_key: string;
  description?: string;
  default_value?: string;
  rollout_percentage: number;
  enabled?: boolean;
  status: string;
}

export interface PlatformWebhook {
  id: string;
  webhook_name: string;
  event_type: string;
  endpoint_url: string;
  http_method?: string;
  retry_policy?: string;
  max_retries: number;
  timeout_seconds: number;
  last_triggered_at?: string;
  success_count: number;
  failure_count: number;
  status: string;
  secret?: string;
}

export type SafePlatformWebhook = Omit<PlatformWebhook, "secret">;

export interface PlatformRateLimit {
  id: string;
  limit_name: string;
  limit_type?: string;
  max_requests: number;
  window_seconds: number;
  burst_size: number;
  scope?: string;
  target_resource?: string;
  current_usage: number;
  reset_at?: string;
  status: string;
}

const platformOperationsReadMiddleware = [
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware({
    action: "platform.read",
    getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
  }),
];

export const listPlatformServiceHealthServerFn = createServerFn({ method: "GET" })
  .middleware(platformOperationsReadMiddleware)
  .handler(async (): Promise<ListResponse<PlatformServiceHealth>> => {
    return encoreFetch<ListResponse<PlatformServiceHealth>>(
      "/inpatient/platform-service-health",
    );
  });

export const listPlatformAuditLogsServerFn = createServerFn({ method: "GET" })
  .middleware(platformOperationsReadMiddleware)
  .handler(async (): Promise<ListResponse<PlatformAuditLog>> => {
    return encoreFetch<ListResponse<PlatformAuditLog>>("/inpatient/platform-audit-logs");
  });

export const listPlatformAPIGatewaysServerFn = createServerFn({ method: "GET" })
  .middleware(platformOperationsReadMiddleware)
  .handler(async (): Promise<ListResponse<PlatformAPIGateway>> => {
    return encoreFetch<ListResponse<PlatformAPIGateway>>("/inpatient/platform-api-gateways");
  });

export const listPlatformFeatureFlagsServerFn = createServerFn({ method: "GET" })
  .middleware(platformOperationsReadMiddleware)
  .handler(async (): Promise<ListResponse<PlatformFeatureFlag>> => {
    return encoreFetch<ListResponse<PlatformFeatureFlag>>("/inpatient/platform-feature-flags");
  });

export const listPlatformWebhooksServerFn = createServerFn({ method: "GET" })
  .middleware(platformOperationsReadMiddleware)
  .handler(async (): Promise<ListResponse<SafePlatformWebhook>> => {
    const response = await encoreFetch<ListResponse<PlatformWebhook>>("/inpatient/platform-webhooks");
    return { data: sanitizeWebhooks(response.data) };
  });

export const listPlatformRateLimitsServerFn = createServerFn({ method: "GET" })
  .middleware(platformOperationsReadMiddleware)
  .handler(async (): Promise<ListResponse<PlatformRateLimit>> => {
    return encoreFetch<ListResponse<PlatformRateLimit>>("/inpatient/platform-rate-limits");
  });

function sanitizeWebhooks(webhooks: PlatformWebhook[]): SafePlatformWebhook[] {
  return webhooks.map((webhook) => {
    const { secret: _secret, ...safeWebhook } = webhook;
    return safeWebhook;
  });
}

export const platformOperationsKeys = {
  all: ["platform-operations"] as const,
  serviceHealth: () => [...platformOperationsKeys.all, "service-health"] as const,
  auditLogs: () => [...platformOperationsKeys.all, "audit-logs"] as const,
  apiGateways: () => [...platformOperationsKeys.all, "api-gateways"] as const,
  featureFlags: () => [...platformOperationsKeys.all, "feature-flags"] as const,
  webhooks: () => [...platformOperationsKeys.all, "webhooks"] as const,
  rateLimits: () => [...platformOperationsKeys.all, "rate-limits"] as const,
};

export const platformServiceHealthQueryOptions = () =>
  queryOptions({
    queryKey: platformOperationsKeys.serviceHealth(),
    queryFn: () => listPlatformServiceHealthServerFn(),
    staleTime: 30_000,
  });

export const platformAuditLogsQueryOptions = () =>
  queryOptions({
    queryKey: platformOperationsKeys.auditLogs(),
    queryFn: () => listPlatformAuditLogsServerFn(),
    staleTime: 30_000,
  });

export const platformAPIGatewaysQueryOptions = () =>
  queryOptions({
    queryKey: platformOperationsKeys.apiGateways(),
    queryFn: () => listPlatformAPIGatewaysServerFn(),
    staleTime: 60_000,
  });

export const platformFeatureFlagsQueryOptions = () =>
  queryOptions({
    queryKey: platformOperationsKeys.featureFlags(),
    queryFn: () => listPlatformFeatureFlagsServerFn(),
    staleTime: 60_000,
  });

export const platformWebhooksQueryOptions = () =>
  queryOptions({
    queryKey: platformOperationsKeys.webhooks(),
    queryFn: () => listPlatformWebhooksServerFn(),
    staleTime: 60_000,
  });

export const platformRateLimitsQueryOptions = () =>
  queryOptions({
    queryKey: platformOperationsKeys.rateLimits(),
    queryFn: () => listPlatformRateLimitsServerFn(),
    staleTime: 60_000,
  });

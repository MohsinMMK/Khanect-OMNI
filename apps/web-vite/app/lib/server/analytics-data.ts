/**
 * Analytics API calls — thin wrappers around the backend Encore APIs.
 */

import type {
  BedOccupancyForecast,
  RevenueLeakageReport,
  VoiceEscalationMetrics,
} from "@khanect/data-layer";
import { getTenantSession } from "./auth";

import { requireEnv } from "@/lib/env";

const ENCORE_API_BASE = requireEnv("VITE_ENCORE_API_BASE", import.meta.env.VITE_ENCORE_API_BASE, "http://localhost:4000");

async function tenantHeaders() {
  const session = await getTenantSession();
  if (!session) throw new Error("Unauthorized");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${session.token}`,
    "X-Tenant-ID": session.tenantId || "",
  };
}

async function fetchAnalytics<T>(path: string): Promise<T> {
  const res = await fetch(`${ENCORE_API_BASE}${path}`, {
    headers: await tenantHeaders(),
  });
  if (!res.ok) throw new Error(`fetchAnalytics failed: ${res.status}`);
  return res.json() as Promise<T>;
}

export const fetchBedOccupancyForecast = (): Promise<BedOccupancyForecast> =>
  fetchAnalytics<BedOccupancyForecast>("/analytics/bed-occupancy-forecast");

export const fetchRevenueLeakage = (): Promise<RevenueLeakageReport> =>
  fetchAnalytics<RevenueLeakageReport>("/analytics/revenue-leakage");

export const fetchVoiceEscalationMetrics = (): Promise<VoiceEscalationMetrics> =>
  fetchAnalytics<VoiceEscalationMetrics>("/analytics/voice-escalations");

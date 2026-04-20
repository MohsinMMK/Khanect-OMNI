/**
 * Analytics API calls — thin wrappers around the backend Encore APIs.
 */

import { getTenantSession } from "./auth";

const API_BASE = process.env.ENCORE_API_BASE || "http://localhost:4000";

async function tenantHeaders() {
  const session = await getTenantSession();
  if (!session) throw new Error("Unauthorized");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${session.accessToken}`,
    "X-Tenant-ID": session.tenantId,
  };
}

export async function fetchBedOccupancyForecast() {
  const res = await fetch(`${API_BASE}/analytics/bed-occupancy-forecast`, {
    headers: await tenantHeaders(),
  });
  if (!res.ok) throw new Error(`fetchBedOccupancyForecast failed: ${res.status}`);
  return res.json();
}

export async function fetchRevenueLeakage() {
  const res = await fetch(`${API_BASE}/analytics/revenue-leakage`, {
    headers: await tenantHeaders(),
  });
  if (!res.ok) throw new Error(`fetchRevenueLeakage failed: ${res.status}`);
  return res.json();
}

export async function fetchVoiceEscalationMetrics() {
  const res = await fetch(`${API_BASE}/analytics/voice-escalations`, {
    headers: await tenantHeaders(),
  });
  if (!res.ok) throw new Error(`fetchVoiceEscalationMetrics failed: ${res.status}`);
  return res.json();
}

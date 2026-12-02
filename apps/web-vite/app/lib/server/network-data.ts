/**
 * Network analytics API calls — thin wrappers around the backend Encore APIs.
 */

import { getTenantSession } from "./session.server";
import { getEncoreApiBaseUrl } from "./encore-fetch";
import { safeServerError } from "./safe-error";

async function apiHeaders() {
  const session = await getTenantSession();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (session?.token) headers["Authorization"] = `Bearer ${session.token}`;
  if (session?.tenantId) headers["X-Tenant-ID"] = session.tenantId;
  return headers;
}

async function safeFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${getEncoreApiBaseUrl()}${url}`, {
    ...init,
    headers: { ...(await apiHeaders()), ...init?.headers },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw safeServerError("Network analytics request failed", { url, status: res.status, body });
  }
  return res.json() as Promise<T>;
}

export function getNetworkOccupancy() {
  return safeFetch<any>("/reports/network/occupancy");
}

export function getNetworkRevenue() {
  return safeFetch<any>("/reports/network/revenue");
}

export function getNetworkSatisfaction() {
  return safeFetch<any>("/reports/network/satisfaction");
}

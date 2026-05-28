/**
 * Network analytics API calls — thin wrappers around the backend Encore APIs.
 */

import { getTenantSession } from "./session.server";

import { requireEnv } from "@/lib/env";

const VITE_ENCORE_BASE_URL = requireEnv(
  "VITE_ENCORE_BASE_URL",
  import.meta.env.VITE_ENCORE_BASE_URL,
  "http://localhost:9400",
);

async function apiHeaders() {
  const session = await getTenantSession();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (session?.token) headers["Authorization"] = `Bearer ${session.token}`;
  if (session?.tenantId) headers["X-Tenant-ID"] = session.tenantId;
  return headers;
}

async function safeFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${VITE_ENCORE_BASE_URL}${url}`, {
    ...init,
    headers: { ...(await apiHeaders()), ...init?.headers },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`${res.status}: ${text || res.statusText}`);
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

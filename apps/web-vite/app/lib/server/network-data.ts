/**
 * Network analytics API calls — thin wrappers around the backend Encore APIs.
 */

import { getTenantSession } from "./session.server";

function requireEnv(name: string, value: string | undefined): string {
  if (value) return value;
  if (import.meta.env.PROD) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return "http://localhost:9400";
}

const BASE = requireEnv("VITE_ENCORE_BASE_URL", import.meta.env.VITE_ENCORE_BASE_URL);

async function apiHeaders() {
  const session = await getTenantSession();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (session?.token) headers["Authorization"] = `Bearer ${session.token}`;
  if (session?.tenantId) headers["X-Tenant-ID"] = session.tenantId;
  return headers;
}

async function safeFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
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

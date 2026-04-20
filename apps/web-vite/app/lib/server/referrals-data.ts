/**
 * Referral API calls — thin wrappers around the backend Encore APIs.
 */

import { getTenantSession } from "./session";

const BASE = import.meta.env.VITE_ENCORE_BASE_URL ?? "http://localhost:9400";

function apiHeaders() {
  const session = getTenantSession();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (session?.token) headers["Authorization"] = `Bearer ${session.token}`;
  if (session?.tenantId) headers["X-Tenant-ID"] = session.tenantId;
  return headers;
}

async function safeFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    ...init,
    headers: { ...apiHeaders(), ...init?.headers },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`${res.status}: ${text || res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export function listReferrals(direction?: string) {
  const params = direction ? `?direction=${encodeURIComponent(direction)}` : "";
  return safeFetch<{ referrals: any[]; count: number }>(`/referrals/list${params}`);
}

export function getReferral(id: string) {
  return safeFetch<any>(`/referrals/${encodeURIComponent(id)}`);
}

export function createReferral(input: any) {
  return safeFetch<any>("/referrals/create", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateReferralStatus(id: string, input: any) {
  return safeFetch<any>(`/referrals/${encodeURIComponent(id)}/status`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function listNetworkHospitals() {
  return safeFetch<{ hospitals: any[] }>("/hospitals/network");
}

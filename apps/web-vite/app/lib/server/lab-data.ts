/**
 * Lab API calls — thin wrappers around the backend Encore APIs.
 */

import { getTenantSession } from "./auth";

const API_BASE = process.env.ENCORE_API_BASE || "http://localhost:4000";

async function tenantHeaders() {
  const session = await getTenantSession();
  if (!session) throw new Error("Unauthorized");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${session.token}`,
    "X-Tenant-ID": session.tenantId || "",
  };
}

export async function fetchLabPanels() {
  const res = await fetch(`${API_BASE}/lab-panels`, {
    headers: await tenantHeaders(),
  });
  if (!res.ok) throw new Error(`fetchLabPanels failed: ${res.status}`);
  return res.json();
}

export async function fetchPatientLabResults(patientId: string) {
  const res = await fetch(`${API_BASE}/patients/${patientId}/lab-results`, {
    headers: await tenantHeaders(),
  });
  if (!res.ok) throw new Error(`fetchPatientLabResults failed: ${res.status}`);
  return res.json();
}

export async function createLabOrder(data: Record<string, unknown>) {
  const res = await fetch(`${API_BASE}/fulfillment-queue/lab`, {
    method: "POST",
    headers: await tenantHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`createLabOrder failed: ${res.status}`);
  return res.json();
}

export async function enterLabResult(resultId: string, data: Record<string, unknown>) {
  const res = await fetch(`${API_BASE}/lab-results/${resultId}`, {
    method: "PUT",
    headers: await tenantHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`enterLabResult failed: ${res.status}`);
  return res.json();
}

export async function approveLabResults(fulfillmentItemId: string) {
  const res = await fetch(`${API_BASE}/fulfillment-queue/lab/${fulfillmentItemId}/approve`, {
    method: "POST",
    headers: await tenantHeaders(),
    body: JSON.stringify({ fulfillment_item_id: fulfillmentItemId }),
  });
  if (!res.ok) throw new Error(`approveLabResults failed: ${res.status}`);
  return res.json();
}

export async function fetchLabOrderResults(fulfillmentItemId: string) {
  // Results are stored in lab_results table, we can query them via the patient results
  // endpoint or a dedicated endpoint. For now, we'll use a direct query approach.
  const res = await fetch(`${API_BASE}/lab-results?fulfillment_item_id=${fulfillmentItemId}`, {
    headers: await tenantHeaders(),
  });
  if (!res.ok) throw new Error(`fetchLabOrderResults failed: ${res.status}`);
  return res.json();
}

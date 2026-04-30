/**
 * Server-only fulfillment data helpers for web-vite (TanStack Start).
 *
 * Thin proxy layer that calls Encore APIs instead of Supabase.
 * This file is server-only. Do not import it in client components.
 */

import type {
  FulfillmentQueueListInput,
  FulfillmentInventoryListInput,
  FulfillmentAlertListInput,
  TablePageInfo,
} from "@khanect/data-layer";

function requireEnv(name: string, value: string | undefined): string {
  if (value) return value;
  if (import.meta.env.PROD) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return "http://localhost:4000";
}

const ENCORE_API_URL = requireEnv("ENCORE_API_URL", process.env.ENCORE_API_URL);

// ---------------------------------------------------------------------------
// Public result types
// ---------------------------------------------------------------------------

export interface FulfillmentQueueItem {
  id: string;
  type: "pharmacy" | "lab" | "diagnostic" | "service" | "prescription" | "requisition";
  patient_name: string;
  description: string;
  status: "pending" | "in_progress" | "completed" | "cancelled";
  priority: "routine" | "urgent" | "stat";
  created_at: string;
  assigned_to?: string;
  source_type?: "prescription" | "requisition";
  ward_name?: string;
  bed_name?: string;
  item_name?: string;
  sku?: string;
  quantity?: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  min_quantity: number;
  unit: string;
  last_restocked?: string;
  reorder_point?: number;
  reorder_quantity?: number;
  expiry_date?: string;
  sku?: string;
  status?: "active" | "inactive" | "discontinued";
}

export interface FulfillmentAlert {
  id: string;
  title: string;
  type: "low_stock" | "urgent_order" | "overdue" | "expiring_soon" | "expired";
  created_at: string;
  resolved: boolean;
}

export interface FulfillmentBoardStats {
  queue_count: number;
  alert_count: number;
  completed_today: number;
}

export interface FulfillmentBoardResult {
  stats: FulfillmentBoardStats;
  recent_queue: FulfillmentQueueItem[];
  recent_alerts: FulfillmentAlert[];
  warning?: string;
}

export interface FulfillmentQueueResult {
  items: FulfillmentQueueItem[];
  pageInfo: TablePageInfo;
  warning?: string;
}

export interface FulfillmentInventoryResult {
  items: InventoryItem[];
  pageInfo: TablePageInfo;
  warning?: string;
}

export interface FulfillmentAlertsResult {
  items: FulfillmentAlert[];
  pageInfo: TablePageInfo;
  warning?: string;
}

// ---------------------------------------------------------------------------
// Helper functions
// ---------------------------------------------------------------------------

function pageInfo(total: number, limit: number, offset: number, returned: number): TablePageInfo {
  return {
    limit,
    offset,
    total,
    hasMore: offset + returned < total,
  };
}

async function encoreGet<T>(path: string, tenantId: string): Promise<T> {
  const res = await fetch(`${ENCORE_API_URL}${path}`, {
    headers: { "X-Tenant-ID": tenantId },
  });
  if (!res.ok) {
    throw new Error(`Encore API error: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

async function encorePost<T>(path: string, tenantId: string, body: unknown): Promise<T> {
  const res = await fetch(`${ENCORE_API_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Tenant-ID": tenantId,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`Encore API error: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

async function encorePut<T>(path: string, tenantId: string, body: unknown): Promise<T> {
  const res = await fetch(`${ENCORE_API_URL}${path}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-Tenant-ID": tenantId,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`Encore API error: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

function mapQueueItem(item: Record<string, unknown>): FulfillmentQueueItem {
  return {
    id: String(item.id),
    type: (item.type as FulfillmentQueueItem["type"]) || "service",
    patient_name: String(item.patient_name || ""),
    description: String(item.description || ""),
    status: (item.status as FulfillmentQueueItem["status"]) || "pending",
    priority: (item.priority as FulfillmentQueueItem["priority"]) || "routine",
    created_at: String(item.created_at),
    assigned_to: item.assigned_to ? String(item.assigned_to) : undefined,
    source_type: item.source_type
      ? (String(item.source_type) as "prescription" | "requisition")
      : undefined,
    ward_name: item.ward_name ? String(item.ward_name) : undefined,
    bed_name: item.bed_name ? String(item.bed_name) : undefined,
    item_name: item.item_name ? String(item.item_name) : undefined,
    sku: item.sku ? String(item.sku) : undefined,
    quantity: typeof item.quantity === "number" ? item.quantity : undefined,
  };
}

function mapInventoryItem(item: Record<string, unknown>): InventoryItem {
  return {
    id: String(item.id),
    name: String(item.name || ""),
    category: String(item.category || ""),
    quantity: typeof item.quantity === "number" ? item.quantity : 0,
    min_quantity: typeof item.reorder_point === "number" ? item.reorder_point : 0,
    unit: String(item.unit || ""),
    last_restocked: item.last_restocked ? String(item.last_restocked) : undefined,
    reorder_point: typeof item.reorder_point === "number" ? item.reorder_point : undefined,
    reorder_quantity: typeof item.reorder_quantity === "number" ? item.reorder_quantity : undefined,
    expiry_date: item.expiry_date ? String(item.expiry_date) : undefined,
    sku: item.sku ? String(item.sku) : undefined,
    status: item.status ? (String(item.status) as InventoryItem["status"]) : undefined,
  };
}

// ---------------------------------------------------------------------------
// fetchFulfillmentBoard
// ---------------------------------------------------------------------------

export async function fetchFulfillmentBoard(tenantId: string): Promise<FulfillmentBoardResult> {
  if (!tenantId) {
    throw new Error("tenantId is required for fulfillment queries");
  }

  const [queueRes, alertsRes, completedRes] = await Promise.all([
    encoreGet<{ data?: unknown[]; total?: number }>(
      `/fulfillment-queue?type=&status=pending&page=1&limit=1`,
      tenantId,
    ).catch(() => ({ data: [], total: 0 })),
    encoreGet<{ data?: unknown[]; total?: number }>(
      `/inventory-alerts/low-stock?page=1&limit=1`,
      tenantId,
    ).catch(() => ({ data: [], total: 0 })),
    encoreGet<{ data?: unknown[]; total?: number }>(
      `/fulfillment-queue?type=&status=completed&page=1&limit=1`,
      tenantId,
    ).catch(() => ({ data: [], total: 0 })),
  ]);

  const [recentQueueRes, recentAlertsRes] = await Promise.all([
    encoreGet<{ data?: unknown[] }>(
      `/fulfillment-queue?type=&status=&page=1&limit=5`,
      tenantId,
    ).catch(() => ({ data: [] })),
    encoreGet<{ data?: unknown[] }>(`/inventory-alerts/low-stock?page=1&limit=5`, tenantId).catch(
      () => ({ data: [] }),
    ),
  ]);

  const warnings: string[] = [];

  return {
    stats: {
      queue_count: queueRes.total ?? 0,
      alert_count: alertsRes.total ?? 0,
      completed_today: completedRes.total ?? 0,
    },
    recent_queue: (recentQueueRes.data ?? []).map((i) =>
      mapQueueItem(i as Record<string, unknown>),
    ),
    recent_alerts: (recentAlertsRes.data ?? [])
      .map((i) => mapInventoryItem(i as Record<string, unknown>))
      .map((inv) => ({
        id: inv.id,
        title: `${inv.name} is low stock`,
        type: "low_stock" as const,
        created_at: new Date().toISOString(),
        resolved: false,
      })),
    warning: warnings.length > 0 ? "Some board data could not be loaded." : undefined,
  };
}

// ---------------------------------------------------------------------------
// fetchFulfillmentQueue
// ---------------------------------------------------------------------------

export async function fetchFulfillmentQueue(
  tenantId: string,
  input: FulfillmentQueueListInput = {},
): Promise<FulfillmentQueueResult> {
  if (!tenantId) {
    throw new Error("tenantId is required for fulfillment queue");
  }

  const limit = input.limit ?? 100;
  const offset = input.offset ?? 0;
  const search = input.search?.trim().toLowerCase() ?? "";

  const res = await encoreGet<{ data?: unknown[]; total?: number }>(
    `/fulfillment-queue?type=&status=&page=1&limit=500`,
    tenantId,
  );

  const items: FulfillmentQueueItem[] = (res.data ?? []).map((i) =>
    mapQueueItem(i as Record<string, unknown>),
  );

  const filteredItems = search
    ? items.filter((item) =>
        [item.type, item.patient_name, item.description, item.status, item.priority]
          .map((value) => value.toLowerCase())
          .some((value) => value.includes(search)),
      )
    : items;

  const pagedItems = filteredItems.slice(offset, offset + limit);

  return {
    items: pagedItems,
    pageInfo: pageInfo(filteredItems.length, limit, offset, pagedItems.length),
  };
}

// ---------------------------------------------------------------------------
// fetchFulfillmentInventory
// ---------------------------------------------------------------------------

export async function fetchFulfillmentInventory(
  tenantId: string,
  input: FulfillmentInventoryListInput = {},
): Promise<FulfillmentInventoryResult> {
  if (!tenantId) {
    throw new Error("tenantId is required for fulfillment inventory");
  }

  const limit = input.limit ?? 200;
  const offset = input.offset ?? 0;
  const search = input.search?.trim().toLowerCase() ?? "";

  const res = await encoreGet<{ data?: unknown[]; total?: number }>(
    `/inventory?category=&location=&query=&page=1&limit=500`,
    tenantId,
  );

  const items: InventoryItem[] = (res.data ?? []).map((i) =>
    mapInventoryItem(i as Record<string, unknown>),
  );

  const filteredItems = search
    ? items.filter((item) =>
        [item.name, item.category, item.unit, item.last_restocked ?? ""]
          .map((value) => value.toLowerCase())
          .some((value) => value.includes(search)),
      )
    : items;

  const pagedItems = filteredItems.slice(offset, offset + limit);

  return {
    items: pagedItems,
    pageInfo: pageInfo(filteredItems.length, limit, offset, pagedItems.length),
  };
}

// ---------------------------------------------------------------------------
// fetchFulfillmentAlerts
// ---------------------------------------------------------------------------

export async function fetchFulfillmentAlerts(
  tenantId: string,
  input: FulfillmentAlertListInput = {},
): Promise<FulfillmentAlertsResult> {
  if (!tenantId) {
    throw new Error("tenantId is required for fulfillment alerts");
  }

  const limit = input.limit ?? 50;
  const offset = input.offset ?? 0;
  const search = input.search?.trim().toLowerCase() ?? "";

  const [lowStockRes, expiringRes] = await Promise.all([
    encoreGet<{ data?: unknown[]; total?: number }>(
      `/inventory-alerts/low-stock?page=1&limit=500`,
      tenantId,
    ).catch(() => ({ data: [], total: 0 })),
    encoreGet<{ data?: unknown[]; total?: number }>(
      `/inventory-alerts/expiring?days=30&page=1&limit=500`,
      tenantId,
    ).catch(() => ({ data: [], total: 0 })),
  ]);

  let alerts: FulfillmentAlert[] = [];

  (lowStockRes.data ?? []).forEach((i) => {
    const inv = mapInventoryItem(i as Record<string, unknown>);
    alerts.push({
      id: `low-${inv.id}`,
      title: `${inv.name} is low stock`,
      type: "low_stock",
      created_at: new Date().toISOString(),
      resolved: false,
    });
  });

  (expiringRes.data ?? []).forEach((i) => {
    const inv = mapInventoryItem(i as Record<string, unknown>);
    const days = inv.expiry_date
      ? Math.ceil((new Date(inv.expiry_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
      : 0;
    alerts.push({
      id: `exp-${inv.id}`,
      title: `${inv.name} ${days < 0 ? "expired" : "expiring soon"}`,
      type: days < 0 ? "expired" : "expiring_soon",
      created_at: new Date().toISOString(),
      resolved: false,
    });
  });

  const filteredItems = search
    ? alerts.filter((item) =>
        [item.title, item.type, String(item.resolved)]
          .map((value) => value.toLowerCase())
          .some((value) => value.includes(search)),
      )
    : alerts;

  const pagedItems = filteredItems.slice(offset, offset + limit);

  return {
    items: pagedItems,
    pageInfo: pageInfo(filteredItems.length, limit, offset, pagedItems.length),
  };
}

// ---------------------------------------------------------------------------
// New proxy functions
// ---------------------------------------------------------------------------

export async function fetchExpiringItems(
  tenantId: string,
  input: FulfillmentInventoryListInput = {},
): Promise<FulfillmentInventoryResult> {
  if (!tenantId) {
    throw new Error("tenantId is required for expiring items");
  }

  const limit = input.limit ?? 200;
  const offset = input.offset ?? 0;
  const page = Math.floor(offset / limit) + 1;

  const res = await encoreGet<{ data?: unknown[]; total?: number }>(
    `/inventory-alerts/expiring?days=30&page=${page}&limit=${limit}`,
    tenantId,
  );

  const items: InventoryItem[] = (res.data ?? []).map((i) =>
    mapInventoryItem(i as Record<string, unknown>),
  );

  return {
    items,
    pageInfo: pageInfo(res.total ?? 0, limit, offset, items.length),
  };
}

export async function acknowledgeAlert(
  tenantId: string,
  id: string,
  status: "acknowledged" | "ordered",
): Promise<void> {
  if (!tenantId) {
    throw new Error("tenantId is required");
  }
  await encorePut(`/inventory-alerts/${id}/acknowledge`, tenantId, { status });
}

export async function createQueueItem(
  tenantId: string,
  input: Record<string, unknown>,
): Promise<FulfillmentQueueItem> {
  if (!tenantId) {
    throw new Error("tenantId is required");
  }
  const res = await encorePost<{ data?: unknown } & Record<string, unknown>>(
    "/fulfillment-queue",
    tenantId,
    input,
  );
  return mapQueueItem(res);
}

export async function updateQueueItemStatus(
  tenantId: string,
  id: string,
  status: string,
): Promise<void> {
  if (!tenantId) {
    throw new Error("tenantId is required");
  }
  await encorePut(`/fulfillment-queue/${id}/status`, tenantId, { status });
}

export async function adjustStock(
  tenantId: string,
  input: { id: string; newQuantity: number; reason: string; notes?: string },
): Promise<void> {
  if (!tenantId) {
    throw new Error("tenantId is required");
  }
  await encorePost(`/inventory/${input.id}/adjust`, tenantId, {
    new_quantity: input.newQuantity,
    reason: input.reason,
    notes: input.notes,
  });
}

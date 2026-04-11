/**
 * Server-only fulfillment data helpers for web-vite (TanStack Start).
 *
 * All queries explicitly scope data to the provided `tenantId` via
 * `.eq('tenant_id', tenantId)` to enforce tenant isolation at the
 * database query level (defense-in-depth alongside RLS).
 *
 * This file is server-only. Do not import it in client components.
 */

import { createRequestSupabaseServerClient } from "../supabase/request.server";
import type {
  FulfillmentQueueListInput,
  FulfillmentInventoryListInput,
  FulfillmentAlertListInput,
  TablePageInfo,
} from "@khanect/data-layer";

// ---------------------------------------------------------------------------
// Row types (internal)
// ---------------------------------------------------------------------------

interface QueueItemRow {
  id: string;
  type: string | null;
  patient_name: string | null;
  description: string | null;
  status: string | null;
  priority: string | null;
  created_at: string;
  assigned_to: string | null;
}

interface InventoryItemRow {
  id: string;
  name: string | null;
  category: string | null;
  quantity: number | null;
  min_quantity: number | null;
  unit: string | null;
  last_restocked: string | null;
}

interface AlertRow {
  id: string;
  title: string | null;
  type: string | null;
  created_at: string;
  resolved: boolean | null;
}

// ---------------------------------------------------------------------------
// Public result types
// ---------------------------------------------------------------------------

export interface FulfillmentQueueItem {
  id: string;
  type: "pharmacy" | "lab" | "diagnostic" | "service";
  patient_name: string;
  description: string;
  status: "pending" | "in_progress" | "completed" | "cancelled";
  priority: "routine" | "urgent" | "stat";
  created_at: string;
  assigned_to?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  min_quantity: number;
  unit: string;
  last_restocked?: string;
}

export interface FulfillmentAlert {
  id: string;
  title: string;
  type: "low_stock" | "urgent_order" | "overdue";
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

function normalizeQueueType(type: string | null): FulfillmentQueueItem["type"] {
  const validTypes: FulfillmentQueueItem["type"][] = ["pharmacy", "lab", "diagnostic", "service"];
  return validTypes.includes(type as FulfillmentQueueItem["type"])
    ? (type as FulfillmentQueueItem["type"])
    : "service";
}

function normalizeQueueStatus(status: string | null): FulfillmentQueueItem["status"] {
  const validStatuses: FulfillmentQueueItem["status"][] = [
    "pending",
    "in_progress",
    "completed",
    "cancelled",
  ];
  return validStatuses.includes(status as FulfillmentQueueItem["status"])
    ? (status as FulfillmentQueueItem["status"])
    : "pending";
}

function normalizeQueuePriority(priority: string | null): FulfillmentQueueItem["priority"] {
  const validPriorities: FulfillmentQueueItem["priority"][] = ["routine", "urgent", "stat"];
  return validPriorities.includes(priority as FulfillmentQueueItem["priority"])
    ? (priority as FulfillmentQueueItem["priority"])
    : "routine";
}

function normalizeAlertType(type: string | null): FulfillmentAlert["type"] {
  const validTypes: FulfillmentAlert["type"][] = ["low_stock", "urgent_order", "overdue"];
  return validTypes.includes(type as FulfillmentAlert["type"])
    ? (type as FulfillmentAlert["type"])
    : "overdue";
}

function pageInfo(total: number, limit: number, offset: number, returned: number): TablePageInfo {
  return {
    limit,
    offset,
    total,
    hasMore: offset + returned < total,
  };
}

function sortStrings(left: string, right: string, direction: "asc" | "desc") {
  return left.localeCompare(right) * (direction === "desc" ? -1 : 1);
}

// ---------------------------------------------------------------------------
// fetchFulfillmentBoard
// ---------------------------------------------------------------------------

export async function fetchFulfillmentBoard(tenantId: string): Promise<FulfillmentBoardResult> {
  if (!tenantId) {
    throw new Error("tenantId is required for fulfillment queries");
  }

  const supabase = await createRequestSupabaseServerClient();
  const warnings: string[] = [];

  // Get queue count
  const { count: queueCount, error: queueCountError } = await supabase
    .from("fulfillment_queue")
    .select("*", { count: "exact", head: true })
    .eq("tenant_id", tenantId)
    .eq("status", "pending");

  if (queueCountError) warnings.push("queue count");

  // Get alert count
  const { count: alertCount, error: alertCountError } = await supabase
    .from("fulfillment_alerts")
    .select("*", { count: "exact", head: true })
    .eq("tenant_id", tenantId)
    .eq("resolved", false);

  if (alertCountError) warnings.push("alert count");

  // Get completed today
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const { count: completedToday, error: completedError } = await supabase
    .from("fulfillment_queue")
    .select("*", { count: "exact", head: true })
    .eq("tenant_id", tenantId)
    .eq("status", "completed")
    .gte("updated_at", today.toISOString());

  if (completedError) warnings.push("completed count");

  // Get recent queue items
  const { data: queueData, error: queueError } = await supabase
    .from("fulfillment_queue")
    .select("id, type, patient_name, description, status, priority, created_at, assigned_to")
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false })
    .limit(5);

  if (queueError) warnings.push("recent queue");

  // Get recent alerts
  const { data: alertsData, error: alertsError } = await supabase
    .from("fulfillment_alerts")
    .select("id, title, type, created_at, resolved")
    .eq("tenant_id", tenantId)
    .eq("resolved", false)
    .order("created_at", { ascending: false })
    .limit(5);

  if (alertsError) warnings.push("recent alerts");

  const recentQueue: FulfillmentQueueItem[] = ((queueData ?? []) as QueueItemRow[]).map((row) => ({
    id: row.id,
    type: normalizeQueueType(row.type),
    patient_name: row.patient_name ?? "",
    description: row.description ?? "",
    status: normalizeQueueStatus(row.status),
    priority: normalizeQueuePriority(row.priority),
    created_at: row.created_at,
    assigned_to: row.assigned_to ?? undefined,
  }));

  const recentAlerts: FulfillmentAlert[] = ((alertsData ?? []) as AlertRow[]).map((row) => ({
    id: row.id,
    title: row.title ?? "",
    type: normalizeAlertType(row.type),
    created_at: row.created_at,
    resolved: row.resolved ?? false,
  }));

  return {
    stats: {
      queue_count: queueCount ?? 0,
      alert_count: alertCount ?? 0,
      completed_today: completedToday ?? 0,
    },
    recent_queue: recentQueue,
    recent_alerts: recentAlerts,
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

  const supabase = await createRequestSupabaseServerClient();
  const limit = input.limit ?? 100;
  const offset = input.offset ?? 0;
  const search = input.search?.trim().toLowerCase() ?? "";
  const sortBy = input.sortBy ?? "createdAt";
  const sortDirection = input.sortDirection ?? "desc";

  const { data, error } = await supabase
    .from("fulfillment_queue")
    .select("id, type, patient_name, description, status, priority, created_at, assigned_to")
    .eq("tenant_id", tenantId)
    .limit(500);

  if (error) {
    return {
      items: [],
      pageInfo: pageInfo(0, limit, offset, 0),
      warning: `Queue data could not be loaded: ${error.message}`,
    };
  }

  const items: FulfillmentQueueItem[] = ((data ?? []) as QueueItemRow[]).map((row) => ({
    id: row.id,
    type: normalizeQueueType(row.type),
    patient_name: row.patient_name ?? "",
    description: row.description ?? "",
    status: normalizeQueueStatus(row.status),
    priority: normalizeQueuePriority(row.priority),
    created_at: row.created_at,
    assigned_to: row.assigned_to ?? undefined,
  }));

  const filteredItems = search
    ? items.filter((item) =>
        [item.type, item.patient_name, item.description, item.status, item.priority]
          .map((value) => value.toLowerCase())
          .some((value) => value.includes(search)),
      )
    : items;

  const sortedItems = [...filteredItems].sort((a, b) => {
    const left =
      sortBy === "priority"
        ? a.priority
        : sortBy === "status"
          ? a.status
          : sortBy === "patientName"
            ? a.patient_name
            : a.created_at;
    const right =
      sortBy === "priority"
        ? b.priority
        : sortBy === "status"
          ? b.status
          : sortBy === "patientName"
            ? b.patient_name
            : b.created_at;
    return sortStrings(left, right, sortDirection);
  });

  const pagedItems = sortedItems.slice(offset, offset + limit);

  return {
    items: pagedItems,
    pageInfo: pageInfo(sortedItems.length, limit, offset, pagedItems.length),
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

  const supabase = await createRequestSupabaseServerClient();
  const limit = input.limit ?? 200;
  const offset = input.offset ?? 0;
  const search = input.search?.trim().toLowerCase() ?? "";
  const sortBy = input.sortBy ?? "name";
  const sortDirection = input.sortDirection ?? "asc";

  const { data, error } = await supabase
    .from("inventory_items")
    .select("id, name, category, quantity, min_quantity, unit, last_restocked")
    .eq("tenant_id", tenantId)
    .limit(500);

  if (error) {
    return {
      items: [],
      pageInfo: pageInfo(0, limit, offset, 0),
      warning: `Inventory data could not be loaded: ${error.message}`,
    };
  }

  const items: InventoryItem[] = ((data ?? []) as InventoryItemRow[]).map((row) => ({
    id: row.id,
    name: row.name ?? "",
    category: row.category ?? "",
    quantity: row.quantity ?? 0,
    min_quantity: row.min_quantity ?? 0,
    unit: row.unit ?? "",
    last_restocked: row.last_restocked ?? undefined,
  }));

  const filteredItems = search
    ? items.filter((item) =>
        [item.name, item.category, item.unit, item.last_restocked ?? ""]
          .map((value) => value.toLowerCase())
          .some((value) => value.includes(search)),
      )
    : items;

  const sortedItems = [...filteredItems].sort((a, b) => {
    const left =
      sortBy === "category"
        ? a.category
        : sortBy === "quantity"
          ? String(a.quantity)
          : sortBy === "lastRestocked"
            ? (a.last_restocked ?? "")
            : a.name;
    const right =
      sortBy === "category"
        ? b.category
        : sortBy === "quantity"
          ? String(b.quantity)
          : sortBy === "lastRestocked"
            ? (b.last_restocked ?? "")
            : b.name;
    return sortStrings(left, right, sortDirection);
  });

  const pagedItems = sortedItems.slice(offset, offset + limit);

  return {
    items: pagedItems,
    pageInfo: pageInfo(sortedItems.length, limit, offset, pagedItems.length),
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

  const supabase = await createRequestSupabaseServerClient();
  const limit = input.limit ?? 50;
  const offset = input.offset ?? 0;
  const search = input.search?.trim().toLowerCase() ?? "";
  const sortBy = input.sortBy ?? "createdAt";
  const sortDirection = input.sortDirection ?? "desc";

  const { data, error } = await supabase
    .from("fulfillment_alerts")
    .select("id, title, type, created_at, resolved")
    .eq("tenant_id", tenantId)
    .eq("resolved", false)
    .limit(500);

  if (error) {
    return {
      items: [],
      pageInfo: pageInfo(0, limit, offset, 0),
      warning: `Alerts data could not be loaded: ${error.message}`,
    };
  }

  const items: FulfillmentAlert[] = ((data ?? []) as AlertRow[]).map((row) => ({
    id: row.id,
    title: row.title ?? "",
    type: normalizeAlertType(row.type),
    created_at: row.created_at,
    resolved: row.resolved ?? false,
  }));

  const filteredItems = search
    ? items.filter((item) =>
        [item.title, item.type, String(item.resolved)]
          .map((value) => value.toLowerCase())
          .some((value) => value.includes(search)),
      )
    : items;

  const sortedItems = [...filteredItems].sort((a, b) => {
    const left =
      sortBy === "type" ? a.type : sortBy === "resolved" ? String(a.resolved) : a.created_at;
    const right =
      sortBy === "type" ? b.type : sortBy === "resolved" ? String(b.resolved) : b.created_at;
    return sortStrings(left, right, sortDirection);
  });

  const pagedItems = sortedItems.slice(offset, offset + limit);

  return {
    items: pagedItems,
    pageInfo: pageInfo(sortedItems.length, limit, offset, pagedItems.length),
  };
}

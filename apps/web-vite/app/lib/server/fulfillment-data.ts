/**
 * Server-only fulfillment data helpers for web-vite (TanStack Start).
 *
 * All queries explicitly scope data to the provided `tenantId` via
 * `.eq('tenant_id', tenantId)` to enforce tenant isolation at the
 * database query level (defense-in-depth alongside RLS).
 *
 * This file is server-only. Do not import it in client components.
 */

import { createRequestSupabaseServerClient } from '../supabase/request.server'

// ---------------------------------------------------------------------------
// Row types (internal)
// ---------------------------------------------------------------------------

interface QueueItemRow {
  id: string
  type: string | null
  patient_name: string | null
  description: string | null
  status: string | null
  priority: string | null
  created_at: string
  assigned_to: string | null
}

interface InventoryItemRow {
  id: string
  name: string | null
  category: string | null
  quantity: number | null
  min_quantity: number | null
  unit: string | null
  last_restocked: string | null
}

interface AlertRow {
  id: string
  title: string | null
  type: string | null
  created_at: string
  resolved: boolean | null
}

// ---------------------------------------------------------------------------
// Public result types
// ---------------------------------------------------------------------------

export interface FulfillmentQueueItem {
  id: string
  type: 'pharmacy' | 'lab' | 'diagnostic' | 'service'
  patient_name: string
  description: string
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  priority: 'routine' | 'urgent' | 'stat'
  created_at: string
  assigned_to?: string
}

export interface InventoryItem {
  id: string
  name: string
  category: string
  quantity: number
  min_quantity: number
  unit: string
  last_restocked?: string
}

export interface FulfillmentAlert {
  id: string
  title: string
  type: 'low_stock' | 'urgent_order' | 'overdue'
  created_at: string
  resolved: boolean
}

export interface FulfillmentBoardStats {
  queue_count: number
  alert_count: number
  completed_today: number
}

export interface FulfillmentBoardResult {
  stats: FulfillmentBoardStats
  recent_queue: FulfillmentQueueItem[]
  recent_alerts: FulfillmentAlert[]
  warning?: string
}

export interface FulfillmentQueueResult {
  items: FulfillmentQueueItem[]
  warning?: string
}

export interface FulfillmentInventoryResult {
  items: InventoryItem[]
  warning?: string
}

export interface FulfillmentAlertsResult {
  items: FulfillmentAlert[]
  warning?: string
}

// ---------------------------------------------------------------------------
// Helper functions
// ---------------------------------------------------------------------------

function normalizeQueueType(type: string | null): FulfillmentQueueItem['type'] {
  const validTypes: FulfillmentQueueItem['type'][] = ['pharmacy', 'lab', 'diagnostic', 'service']
  return validTypes.includes(type as FulfillmentQueueItem['type']) 
    ? (type as FulfillmentQueueItem['type']) 
    : 'service'
}

function normalizeQueueStatus(status: string | null): FulfillmentQueueItem['status'] {
  const validStatuses: FulfillmentQueueItem['status'][] = ['pending', 'in_progress', 'completed', 'cancelled']
  return validStatuses.includes(status as FulfillmentQueueItem['status'])
    ? (status as FulfillmentQueueItem['status'])
    : 'pending'
}

function normalizeQueuePriority(priority: string | null): FulfillmentQueueItem['priority'] {
  const validPriorities: FulfillmentQueueItem['priority'][] = ['routine', 'urgent', 'stat']
  return validPriorities.includes(priority as FulfillmentQueueItem['priority'])
    ? (priority as FulfillmentQueueItem['priority'])
    : 'routine'
}

function normalizeAlertType(type: string | null): FulfillmentAlert['type'] {
  const validTypes: FulfillmentAlert['type'][] = ['low_stock', 'urgent_order', 'overdue']
  return validTypes.includes(type as FulfillmentAlert['type'])
    ? (type as FulfillmentAlert['type'])
    : 'overdue'
}

// ---------------------------------------------------------------------------
// fetchFulfillmentBoard
// ---------------------------------------------------------------------------

export async function fetchFulfillmentBoard(tenantId: string): Promise<FulfillmentBoardResult> {
  if (!tenantId) {
    throw new Error('tenantId is required for fulfillment queries')
  }

  const supabase = await createRequestSupabaseServerClient()
  const warnings: string[] = []

  // Get queue count
  const { count: queueCount, error: queueCountError } = await supabase
    .from('fulfillment_queue')
    .select('*', { count: 'exact', head: true })
    .eq('tenant_id', tenantId)
    .eq('status', 'pending')

  if (queueCountError) warnings.push('queue count')

  // Get alert count
  const { count: alertCount, error: alertCountError } = await supabase
    .from('fulfillment_alerts')
    .select('*', { count: 'exact', head: true })
    .eq('tenant_id', tenantId)
    .eq('resolved', false)

  if (alertCountError) warnings.push('alert count')

  // Get completed today
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const { count: completedToday, error: completedError } = await supabase
    .from('fulfillment_queue')
    .select('*', { count: 'exact', head: true })
    .eq('tenant_id', tenantId)
    .eq('status', 'completed')
    .gte('updated_at', today.toISOString())

  if (completedError) warnings.push('completed count')

  // Get recent queue items
  const { data: queueData, error: queueError } = await supabase
    .from('fulfillment_queue')
    .select('id, type, patient_name, description, status, priority, created_at, assigned_to')
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false })
    .limit(5)

  if (queueError) warnings.push('recent queue')

  // Get recent alerts
  const { data: alertsData, error: alertsError } = await supabase
    .from('fulfillment_alerts')
    .select('id, title, type, created_at, resolved')
    .eq('tenant_id', tenantId)
    .eq('resolved', false)
    .order('created_at', { ascending: false })
    .limit(5)

  if (alertsError) warnings.push('recent alerts')

  const recentQueue: FulfillmentQueueItem[] = ((queueData ?? []) as QueueItemRow[]).map((row) => ({
    id: row.id,
    type: normalizeQueueType(row.type),
    patient_name: row.patient_name ?? '',
    description: row.description ?? '',
    status: normalizeQueueStatus(row.status),
    priority: normalizeQueuePriority(row.priority),
    created_at: row.created_at,
    assigned_to: row.assigned_to ?? undefined,
  }))

  const recentAlerts: FulfillmentAlert[] = ((alertsData ?? []) as AlertRow[]).map((row) => ({
    id: row.id,
    title: row.title ?? '',
    type: normalizeAlertType(row.type),
    created_at: row.created_at,
    resolved: row.resolved ?? false,
  }))

  return {
    stats: {
      queue_count: queueCount ?? 0,
      alert_count: alertCount ?? 0,
      completed_today: completedToday ?? 0,
    },
    recent_queue: recentQueue,
    recent_alerts: recentAlerts,
    warning: warnings.length > 0 ? 'Some board data could not be loaded.' : undefined,
  }
}

// ---------------------------------------------------------------------------
// fetchFulfillmentQueue
// ---------------------------------------------------------------------------

export async function fetchFulfillmentQueue(tenantId: string): Promise<FulfillmentQueueResult> {
  if (!tenantId) {
    throw new Error('tenantId is required for fulfillment queue')
  }

  const supabase = await createRequestSupabaseServerClient()

  const { data, error } = await supabase
    .from('fulfillment_queue')
    .select('id, type, patient_name, description, status, priority, created_at, assigned_to')
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false })
    .limit(100)

  if (error) {
    throw new Error(`Failed to load queue: ${error.message}`)
  }

  const items: FulfillmentQueueItem[] = ((data ?? []) as QueueItemRow[]).map((row) => ({
    id: row.id,
    type: normalizeQueueType(row.type),
    patient_name: row.patient_name ?? '',
    description: row.description ?? '',
    status: normalizeQueueStatus(row.status),
    priority: normalizeQueuePriority(row.priority),
    created_at: row.created_at,
    assigned_to: row.assigned_to ?? undefined,
  }))

  return { items }
}

// ---------------------------------------------------------------------------
// fetchFulfillmentInventory
// ---------------------------------------------------------------------------

export async function fetchFulfillmentInventory(tenantId: string): Promise<FulfillmentInventoryResult> {
  if (!tenantId) {
    throw new Error('tenantId is required for fulfillment inventory')
  }

  const supabase = await createRequestSupabaseServerClient()

  const { data, error } = await supabase
    .from('inventory_items')
    .select('id, name, category, quantity, min_quantity, unit, last_restocked')
    .eq('tenant_id', tenantId)
    .order('name', { ascending: true })
    .limit(200)

  if (error) {
    throw new Error(`Failed to load inventory: ${error.message}`)
  }

  const items: InventoryItem[] = ((data ?? []) as InventoryItemRow[]).map((row) => ({
    id: row.id,
    name: row.name ?? '',
    category: row.category ?? '',
    quantity: row.quantity ?? 0,
    min_quantity: row.min_quantity ?? 0,
    unit: row.unit ?? '',
    last_restocked: row.last_restocked ?? undefined,
  }))

  return { items }
}

// ---------------------------------------------------------------------------
// fetchFulfillmentAlerts
// ---------------------------------------------------------------------------

export async function fetchFulfillmentAlerts(tenantId: string): Promise<FulfillmentAlertsResult> {
  if (!tenantId) {
    throw new Error('tenantId is required for fulfillment alerts')
  }

  const supabase = await createRequestSupabaseServerClient()

  const { data, error } = await supabase
    .from('fulfillment_alerts')
    .select('id, title, type, created_at, resolved')
    .eq('tenant_id', tenantId)
    .eq('resolved', false)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) {
    throw new Error(`Failed to load alerts: ${error.message}`)
  }

  const items: FulfillmentAlert[] = ((data ?? []) as AlertRow[]).map((row) => ({
    id: row.id,
    title: row.title ?? '',
    type: normalizeAlertType(row.type),
    created_at: row.created_at,
    resolved: row.resolved ?? false,
  }))

  return { items }
}


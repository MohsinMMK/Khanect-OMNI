/**
 * Server-only facilities data helpers for web-vite (TanStack Start).
 *
 * All queries explicitly scope data to the provided `tenantId` via
 * `.eq('tenant_id', tenantId)` to enforce tenant isolation at the
 * database query level (defense-in-depth alongside RLS).
 *
 * This file is server-only. Do not import it in client components.
 */

import { createRequestSupabaseServerClient } from '../supabase/request.server'
import type {
  FacilitiesJob,
  FacilitiesAlert,
  FacilitiesJobListInput,
  FacilitiesAlertListInput,
  FacilitiesHistoryListInput,
} from '@khanect/data-layer'

// ---------------------------------------------------------------------------
// Row types (internal)
// ---------------------------------------------------------------------------

interface TaskRow {
  id: string
  title: string
  description: string | null
  status: string | null
  priority: string | null
  assigned_to: string | null
  due_at: string | null
  created_at: string
  tenant_id: string
}

interface AlertRow {
  id: string
  title: string
  severity: string | null
  created_at: string
  resolved: boolean | null
  tenant_id: string
}

// ---------------------------------------------------------------------------
// Shared utilities
// ---------------------------------------------------------------------------

const ADMIN_ROLES = new Set(['admin', 'tenant_admin', 'super_admin'])
const FACILITIES_ROLES = new Set(['facilities', 'housekeeping', 'maintenance', 'security', 'ambulance'])

function normalizeRole(role: string | null | undefined): string {
  if (!role) return ''
  return role.trim().toLowerCase().replace(/[\s-]+/g, '_')
}

function mapTaskToFacilitiesJob(row: TaskRow): FacilitiesJob {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? undefined,
    status: normalizeFacilitiesJobStatus(row.status),
    priority: normalizeFacilitiesJobPriority(row.priority),
    assigned_to: row.assigned_to ?? undefined,
    due_at: row.due_at ?? undefined,
    created_at: row.created_at,
  }
}

function normalizeFacilitiesJobStatus(status: string | null): FacilitiesJob['status'] {
  const normalized = normalizeRole(status)
  switch (normalized) {
    case 'in_progress':
      return 'in_progress'
    case 'completed':
      return 'completed'
    case 'overdue':
      return 'overdue'
    case 'pending':
    default:
      return 'pending'
  }
}

function normalizeFacilitiesJobPriority(priority: string | null): FacilitiesJob['priority'] {
  const normalized = normalizeRole(priority)
  switch (normalized) {
    case 'high':
      return 'high'
    case 'urgent':
      return 'urgent'
    case 'low':
      return 'low'
    case 'medium':
    default:
      return 'medium'
  }
}

function mapAlertToFacilitiesAlert(row: AlertRow): FacilitiesAlert {
  return {
    id: row.id,
    title: row.title,
    severity: normalizeAlertSeverity(row.severity),
    created_at: row.created_at,
    resolved: row.resolved ?? false,
  }
}

function normalizeAlertSeverity(severity: string | null): FacilitiesAlert['severity'] {
  const normalized = normalizeRole(severity)
  switch (normalized) {
    case 'warning':
      return 'warning'
    case 'critical':
      return 'critical'
    case 'info':
    default:
      return 'info'
  }
}

// ---------------------------------------------------------------------------
// Public result types
// ---------------------------------------------------------------------------

export interface FacilitiesJobListResult {
  jobs: FacilitiesJob[]
  warning: string | null
}

export interface FacilitiesAlertListResult {
  alerts: FacilitiesAlert[]
  warning: string | null
}

export interface FacilitiesHistoryListResult {
  items: FacilitiesJob[]
  warning: string | null
}

// ---------------------------------------------------------------------------
// Query params
// ---------------------------------------------------------------------------

export interface FacilitiesJobsParams {
  tenantId: string
  profileId: string
  role: string | null | undefined
  input: FacilitiesJobListInput
}

export interface FacilitiesAlertsParams {
  tenantId: string
  input: FacilitiesAlertListInput
}

export interface FacilitiesHistoryParams {
  tenantId: string
  profileId: string
  role: string | null | undefined
  input: FacilitiesHistoryListInput
}

// ---------------------------------------------------------------------------
// fetchTenantFacilitiesJobs
// ---------------------------------------------------------------------------

/**
 * Returns facilities jobs for the current tenant.
 * Explicitly scoped to `tenantId`.
 *
 * Throws if `tenantId` is empty.
 */
export async function fetchTenantFacilitiesJobs({
  tenantId,
  profileId,
  role,
  input,
}: FacilitiesJobsParams): Promise<FacilitiesJobListResult> {
  if (!tenantId) {
    throw new Error('tenantId is required for facilities jobs queries')
  }

  const supabase = await createRequestSupabaseServerClient()
  const normalizedRole = normalizeRole(role)
  const warnings: string[] = []

  let query = supabase
    .from('tasks')
    .select('id, title, description, status, priority, assigned_to, due_at, created_at, tenant_id')
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false })
    .limit(input.limit ?? 100)

  // Apply status filter if provided
  if (input.status && input.status.length > 0) {
    query = query.in('status', input.status)
  }

  // Apply priority filter if provided
  if (input.priority && input.priority.length > 0) {
    query = query.in('priority', input.priority)
  }

  // Apply assignedTo filter if provided
  if (input.assignedTo) {
    query = query.eq('assigned_to', input.assignedTo)
  }

  // Non-admin users only see their own assigned tasks
  if (!ADMIN_ROLES.has(normalizedRole)) {
    query = query.eq('assigned_to', profileId)
  }

  // For facilities roles, only show relevant task types
  if (FACILITIES_ROLES.has(normalizedRole)) {
    // Tasks tagged with facilities-related categories
    query = query.or('priority.eq.high,priority.eq.urgent,status.eq.pending')
  }

  const { data, error } = await query

  if (error) {
    warnings.push('tasks')
  }

  const rows = (data ?? []) as TaskRow[]
  const jobs = rows.map(mapTaskToFacilitiesJob)

  return {
    jobs,
    warning: warnings.length > 0 ? 'Some facilities data could not be loaded.' : null,
  }
}

// ---------------------------------------------------------------------------
// fetchTenantFacilitiesAlerts
// ---------------------------------------------------------------------------

/**
 * Returns facilities alerts for the current tenant.
 * Explicitly scoped to `tenantId`.
 *
 * Throws if `tenantId` is empty.
 */
export async function fetchTenantFacilitiesAlerts({
  tenantId,
  input,
}: FacilitiesAlertsParams): Promise<FacilitiesAlertListResult> {
  if (!tenantId) {
    throw new Error('tenantId is required for facilities alerts queries')
  }

  const supabase = await createRequestSupabaseServerClient()
  const warnings: string[] = []

  let query = supabase
    .from('alerts')
    .select('id, title, severity, created_at, resolved, tenant_id')
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false })
    .limit(input.limit ?? 50)

  // Apply severity filter if provided
  if (input.severity && input.severity.length > 0) {
    query = query.in('severity', input.severity)
  }

  // Apply resolved filter if provided
  if (input.resolved !== undefined) {
    query = query.eq('resolved', input.resolved)
  }

  const { data, error } = await query

  if (error) {
    warnings.push('alerts')
  }

  const rows = (data ?? []) as AlertRow[]
  const alerts = rows.map(mapAlertToFacilitiesAlert)

  return {
    alerts,
    warning: warnings.length > 0 ? 'Some alerts could not be loaded.' : null,
  }
}

// ---------------------------------------------------------------------------
// fetchTenantFacilitiesHistory
// ---------------------------------------------------------------------------

/**
 * Returns completed facilities jobs (history) for the current tenant.
 * Explicitly scoped to `tenantId`.
 *
 * Throws if `tenantId` is empty.
 */
export async function fetchTenantFacilitiesHistory({
  tenantId,
  profileId,
  role,
  input,
}: FacilitiesHistoryParams): Promise<FacilitiesHistoryListResult> {
  if (!tenantId) {
    throw new Error('tenantId is required for facilities history queries')
  }

  const supabase = await createRequestSupabaseServerClient()
  const normalizedRole = normalizeRole(role)
  const warnings: string[] = []

  let query = supabase
    .from('tasks')
    .select('id, title, description, status, priority, assigned_to, due_at, created_at, tenant_id')
    .eq('tenant_id', tenantId)
    .eq('status', 'completed')
    .order('created_at', { ascending: false })
    .limit(input.limit ?? 100)

  // Apply date range filters if provided
  if (input.from) {
    query = query.gte('created_at', input.from)
  }
  if (input.to) {
    query = query.lte('created_at', input.to)
  }

  // Non-admin users only see their own assigned tasks
  if (!ADMIN_ROLES.has(normalizedRole)) {
    query = query.eq('assigned_to', profileId)
  }

  const { data, error } = await query

  if (error) {
    warnings.push('history')
  }

  const rows = (data ?? []) as TaskRow[]
  const items = rows.map(mapTaskToFacilitiesJob)

  return {
    items,
    warning: warnings.length > 0 ? 'Some history data could not be loaded.' : null,
  }
}


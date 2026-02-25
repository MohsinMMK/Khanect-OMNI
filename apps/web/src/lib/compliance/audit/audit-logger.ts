/**
 * Audit Logger for DPDP Compliance
 * 
 * Captures all DPDP-relevant events for compliance auditing:
 * - Data access events
 * - Consent lifecycle events
 * - Authentication events
 * - Data export/deletion events
 * 
 * All events include actor, tenant, patient, resource info,
 * IP address and user agent for complete audit trails.
 */

import { createClient } from '@/lib/supabase/server'
import { createServiceRoleClient } from '@/lib/supabase/service-role'

let missingServiceRoleWarningEmitted = false

/**
 * DPDP-relevant audit event types
 */
export type AuditEventType =
  | 'data_access'
  | 'consent_granted'
  | 'consent_revoked'
  | 'data_export'
  | 'data_deletion'
  | 'login'
  | 'logout'
  | 'failed_auth'

/**
 * Actor types for audit events
 */
export type ActorType = 'user' | 'system' | 'external'

/**
 * Audit log entry structure
 * Captures all required DPDP compliance fields
 */
export interface AuditLogEntry {
  event_type: AuditEventType
  actor_id: string
  actor_type: ActorType
  tenant_id: string
  patient_id?: string
  resource_type?: string
  resource_id?: string
  action: string
  reason?: string
  data_categories?: string[]
  consent_id?: string
  ip_address?: string
  user_agent?: string
  metadata?: Record<string, unknown>
}

/**
 * Filters for querying audit trail
 */
export interface AuditTrailFilters {
  patient_id?: string
  event_type?: AuditEventType
  date_from?: string
  date_to?: string
  limit?: number
}

/**
 * Log an audit event to the database
 * 
 * @param entry - The audit log entry to record
 * @returns Promise that resolves when the log is written
 * 
 * Note: Errors are logged but not thrown to prevent
 * breaking functionality due to audit logging failures
 */
export async function logAuditEvent(entry: AuditLogEntry): Promise<void> {
  const serviceRoleClient = createServiceRoleClient()
  if (!serviceRoleClient && !missingServiceRoleWarningEmitted) {
    missingServiceRoleWarningEmitted = true
    console.warn(
      'SUPABASE_SERVICE_ROLE_KEY is not set; audit writes will rely on user context and may be denied by RLS policies.'
    )
  }

  const supabase = serviceRoleClient ?? (await createClient())

  const { error } = await supabase.from('audit_log').insert({
    ...entry,
    timestamp: new Date().toISOString(),
  })

  if (error) {
    console.error('Failed to write audit log:', error)
    // Don't throw - audit logging should not break functionality
  }
}

/**
 * Query audit trail with filters
 * 
 * @param tenantId - Tenant ID for isolation
 * @param filters - Query filters (patient_id, event_type, date range, limit)
 * @returns Array of audit log entries ordered by timestamp (descending)
 */
export async function getAuditTrail(
  tenantId: string,
  filters: AuditTrailFilters
): Promise<unknown[]> {
  const supabase = await createClient()

  let query = supabase
    .from('audit_log')
    .select('*')
    .eq('tenant_id', tenantId)

  if (filters.patient_id) {
    query = query.eq('patient_id', filters.patient_id)
  }
  if (filters.event_type) {
    query = query.eq('event_type', filters.event_type)
  }
  if (filters.date_from) {
    query = query.gte('timestamp', filters.date_from)
  }
  if (filters.date_to) {
    query = query.lte('timestamp', filters.date_to)
  }

  const { data, error } = await query
    .order('timestamp', { ascending: false })
    .limit(filters.limit || 100)

  if (error) throw error
  return data || []
}

/**
 * Helper to extract IP address from request headers
 * Handles various proxy configurations
 */
export function getClientIp(request: Request): string | undefined {
  const headers = request.headers

  // Check for forwarded headers (common with proxies/load balancers)
  const forwardedFor = headers.get('x-forwarded-for')
  if (forwardedFor) {
    // Get the first IP in the chain (original client)
    return forwardedFor.split(',')[0].trim()
  }

  const realIp = headers.get('x-real-ip')
  if (realIp) {
    return realIp
  }

  // Fall back to remote address if available
  // Note: This may not be available in all serverless environments
  return undefined
}

/**
 * Helper to get user agent from request
 */
export function getUserAgent(request: Request): string | undefined {
  return request.headers.get('user-agent') || undefined
}

import type { PostgrestError } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'

export type AuditOutcome = 'success' | 'denied' | 'failure'

export interface AuditActor {
  id: string | null
  role?: string | null
  is_super_admin?: boolean | null
}

export interface AuditTenant {
  id: string | null
}

export interface AuditEvent {
  actor: AuditActor
  tenant: AuditTenant
  action: string
  resource: string
  resource_id?: string | null
  metadata?: Record<string, unknown> | null
  outcome: AuditOutcome
}

type ServerSupabaseClient = Awaited<ReturnType<typeof createClient>>

interface RecordAuditEventOptions {
  supabase?: ServerSupabaseClient
}

const REDACTED_VALUE = '[REDACTED]'
const MAX_AUDIT_DEPTH = 4
const MAX_AUDIT_ARRAY_ITEMS = 25
const MAX_AUDIT_STRING_LENGTH = 512
const SENSITIVE_KEY_PATTERN =
  /(name|full_name|first_name|last_name|email|phone|mobile|address|aadhaar|abha|mrn|uhid|dob|birth|diagnos|symptom|medication|prescription|allerg|history|note|clinical|document|attachment|password|secret|token|authorization)/i

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function sanitizeString(value: string): string {
  return value.length > MAX_AUDIT_STRING_LENGTH
    ? `${value.slice(0, MAX_AUDIT_STRING_LENGTH)}...[TRUNCATED]`
    : value
}

function sanitizeValue(value: unknown, depth: number): unknown {
  if (depth > MAX_AUDIT_DEPTH) {
    return '[TRUNCATED]'
  }

  if (value === null || value === undefined) {
    return value
  }

  if (typeof value === 'string') {
    return sanitizeString(value)
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return value
  }

  if (value instanceof Date) {
    return value.toISOString()
  }

  if (Array.isArray(value)) {
    return value.slice(0, MAX_AUDIT_ARRAY_ITEMS).map(item => sanitizeValue(item, depth + 1))
  }

  if (isPlainObject(value)) {
    const sanitized: Record<string, unknown> = {}
    for (const [key, nestedValue] of Object.entries(value)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        sanitized[key] = REDACTED_VALUE
        continue
      }
      sanitized[key] = sanitizeValue(nestedValue, depth + 1)
    }
    return sanitized
  }

  return '[UNSUPPORTED]'
}

export function sanitizeAuditPayload(payload: Record<string, unknown> | null | undefined): Record<string, unknown> {
  if (!payload) {
    return {}
  }

  const sanitized = sanitizeValue(payload, 0)
  return isPlainObject(sanitized) ? sanitized : {}
}

function isMissingRelationError(error: PostgrestError | null): boolean {
  if (!error) {
    return false
  }

  return (
    error.code === '42P01' ||
    error.message.toLowerCase().includes('does not exist') ||
    error.message.toLowerCase().includes('relation')
  )
}

export async function recordAuditEvent(
  event: AuditEvent,
  options: RecordAuditEventOptions = {}
): Promise<void> {
  const supabase = options.supabase ?? (await createClient())

  const payload = {
    actor_id: event.actor.id,
    actor_role: event.actor.role ?? null,
    actor_is_super_admin: event.actor.is_super_admin ?? null,
    tenant_id: event.tenant.id,
    action: event.action,
    resource: event.resource,
    resource_id: event.resource_id ?? null,
    metadata: sanitizeAuditPayload(event.metadata),
    outcome: event.outcome,
  }

  try {
    const { error } = await supabase.schema('public').from('audit_logs').insert(payload)

    if (!error || isMissingRelationError(error)) {
      return
    }

    console.warn('[audit] failed to persist audit log', {
      code: error.code ?? 'unknown',
    })
  } catch {
    // Audit logging is best-effort and should never break request handling.
  }
}

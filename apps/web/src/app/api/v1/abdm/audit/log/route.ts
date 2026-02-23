/**
 * Audit Log API Route
 * 
 * GET /api/v1/abdm/audit/log
 * 
 * Query audit logs with filtering support.
 * Admin-only access for compliance review.
 * 
 * Query Parameters:
 * - patient_id: Filter by patient UUID (optional)
 * - event_type: Filter by event type (optional)
 * - date_from: ISO timestamp for start date (optional)
 * - date_to: ISO timestamp for end date (optional)
 * - limit: Max records to return (1-1000, default: 100)
 * 
 * Response:
 * - logs: Array of audit log entries
 * 
 * Access Control:
 * - Requires authentication
 * - Admin role only
 * - Tenant-scoped (users can only see their tenant's logs)
 */

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { getAuditTrail, type AuditEventType } from '@/lib/compliance/audit/audit-logger'

/**
 * Zod schema for audit query validation
 */
const auditQuerySchema = z.object({
  patient_id: z.string().uuid().optional(),
  event_type: z.enum([
    'data_access',
    'consent_granted',
    'consent_revoked',
    'data_export',
    'data_deletion',
    'login',
    'logout',
    'failed_auth',
  ] as const).optional(),
  date_from: z.string().datetime().optional(),
  date_to: z.string().datetime().optional(),
  limit: z.number().min(1).max(1000).optional(),
})

export type AuditQueryParams = z.infer<typeof auditQuerySchema>

/**
 * GET handler for querying audit logs
 * 
 * Only admin users can access audit logs.
 * Results are scoped to the user's tenant.
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Validate authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        {
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
          },
        },
        { status: 401 }
      )
    }

    // Get user's tenant and role
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('tenant_id, role')
      .eq('id', user.id)
      .single()

    if (userError || !userData?.tenant_id) {
      return NextResponse.json(
        {
          error: {
            code: 'TENANT_NOT_FOUND',
            message: 'User tenant not found',
          },
        },
        { status: 403 }
      )
    }

    // Only admins can view audit logs
    if (userData.role !== 'admin') {
      return NextResponse.json(
        {
          error: {
            code: 'FORBIDDEN',
            message: 'Admin access required to view audit logs',
          },
        },
        { status: 403 }
      )
    }

    // Parse and validate query parameters
    const { searchParams } = new URL(request.url)
    
    const limitParam = searchParams.get('limit')
    const validationResult = auditQuerySchema.safeParse({
      patient_id: searchParams.get('patient_id') || undefined,
      event_type: (searchParams.get('event_type') as AuditEventType) || undefined,
      date_from: searchParams.get('date_from') || undefined,
      date_to: searchParams.get('date_to') || undefined,
      limit: limitParam ? parseInt(limitParam, 10) : undefined,
    })

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid query parameters',
            details: validationResult.error.errors,
          },
        },
        { status: 400 }
      )
    }

    const filters = validationResult.data

    // Query audit trail
    const logs = await getAuditTrail(userData.tenant_id, filters)

    return NextResponse.json({ logs })

  } catch (error) {
    console.error('Audit log query error:', error)

    return NextResponse.json(
      {
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An unexpected error occurred while querying audit logs',
        },
      },
      { status: 500 }
    )
  }
}

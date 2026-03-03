import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { canUploadReportsAndScans, resolveEffectiveRole } from '@/lib/auth/role-capabilities'
import { authorizeAccess } from '@/lib/auth/openfga'
import { createClient } from '@/lib/supabase/server'
import {
  createUploadSession,
  getPresignedUploadUrl,
  CHUNK_SIZE,
  UploadValidationError,
} from '@/lib/mobile/upload/chunked-upload'
import { withApiTelemetry } from '@/lib/observability/api-telemetry'

const initUploadSchema = z.object({
  filename: z.string().min(1).max(255),
  mime_type: z.string().min(1).max(100),
  size: z.number().int().min(1).max(50 * 1024 * 1024), // Max 50MB
})

// Initialize upload session
export async function POST(request: NextRequest) {
  return withApiTelemetry(
    {
      route: '/api/v1/mobile/upload',
      method: 'POST',
      captureSentry: true,
    },
    async () => {
      try {
        const supabase = await createClient()

        // Auth check
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser()

        if (authError || !user) {
          return NextResponse.json(
            { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
            { status: 401 }
          )
        }

        // Get user's tenant
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('tenant_id, role, role_override')
          .eq('id', user.id)
          .single()

        if (userError || !userData?.tenant_id) {
          return NextResponse.json(
            { error: { code: 'TENANT_NOT_FOUND', message: 'Tenant not found' } },
            { status: 403 }
          )
        }

        const effectiveRole = resolveEffectiveRole({
          role: userData.role,
          role_override: userData.role_override,
        })

        if (!canUploadReportsAndScans(effectiveRole)) {
          return NextResponse.json(
            { error: { code: 'FORBIDDEN', message: 'Only fulfillment or providers can upload reports and scans' } },
            { status: 403 }
          )
        }

        const uploadDecision = await authorizeAccess({
          action: 'report.upload',
          userId: user.id,
          tenantId: userData.tenant_id,
          role: effectiveRole,
        })

        if (!uploadDecision.allowed) {
          return NextResponse.json(
            { error: { code: 'FORBIDDEN', message: 'Access denied by authorization policy' } },
            { status: 403 }
          )
        }

        // Validate request body
        let body: unknown
        try {
          body = await request.json()
        } catch {
          return NextResponse.json(
            { error: { code: 'INVALID_JSON', message: 'Invalid JSON body' } },
            { status: 400 }
          )
        }

        const validationResult = initUploadSchema.safeParse(body)

        if (!validationResult.success) {
          return NextResponse.json(
            {
              error: {
                code: 'VALIDATION_ERROR',
                message: 'Invalid request data',
                details: validationResult.error.issues,
              },
            },
            { status: 400 }
          )
        }

        const validated = validationResult.data

        // Create upload session
        const session = await createUploadSession(userData.tenant_id, user.id, validated)

        // Generate presigned URLs for first batch of chunks (up to 5 chunks at a time)
        const batchSize = Math.min(session.chunks_total, 5)
        const urls = await Promise.all(
          Array.from({ length: batchSize }, (_, i) => getPresignedUploadUrl(session.id, i))
        )

        return NextResponse.json({
          session_id: session.id,
          chunk_size: CHUNK_SIZE,
          chunks_total: session.chunks_total,
          upload_urls: urls.map((url, i) => ({ chunk_index: i, url })),
        })
      } catch (error) {
        if (error instanceof UploadValidationError) {
          return NextResponse.json(
            { error: { code: 'VALIDATION_ERROR', message: error.message } },
            { status: 400 }
          )
        }

        console.error('Upload init error:', error)
        return NextResponse.json(
          { error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
          { status: 500 }
        )
      }
    }
  )
}

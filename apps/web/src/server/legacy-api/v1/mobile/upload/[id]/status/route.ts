import { NextRequest, NextResponse } from 'next/server'
import { canUploadReportsAndScans, resolveEffectiveRole } from '@/lib/auth/role-capabilities'
import { authorizeAccess } from '@/lib/auth/openfga'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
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
        { error: { code: 'FORBIDDEN', message: 'Insufficient permissions' } },
        { status: 403 }
      )
    }

    const statusDecision = await authorizeAccess({
      action: 'report.upload',
      userId: user.id,
      tenantId: userData.tenant_id,
      role: effectiveRole,
    })

    if (!statusDecision.allowed) {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Access denied by authorization policy' } },
        { status: 403 }
      )
    }

    // Get upload session with tenant verification
    const { data: session, error: sessionError } = await supabase
      .from('upload_sessions')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (sessionError || !session) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Upload session not found' } },
        { status: 404 }
      )
    }

    // Calculate progress percentage
    const percentage =
      session.chunks_total > 0
        ? Math.round((session.chunks_received / session.chunks_total) * 100)
        : 0

    return NextResponse.json({
      session_id: session.id,
      status: session.status,
      progress: {
        chunks_total: session.chunks_total,
        chunks_received: session.chunks_received,
        percentage,
      },
      file: {
        filename: session.filename,
        size: session.size,
        mime_type: session.mime_type,
      },
      created_at: session.created_at,
      updated_at: session.updated_at,
    })
  } catch (error) {
    console.error('Upload status error:', error)
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
      { status: 500 }
    )
  }
}

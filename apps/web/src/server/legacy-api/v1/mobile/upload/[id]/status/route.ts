import { NextRequest, NextResponse } from 'next/server'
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

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 })
    }

    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('tenant_id, role, id')
      .eq('id', user.id)
      .single()

    if (userError || !userData) {
      return NextResponse.json({ error: { code: 'USER_NOT_FOUND', message: 'User profile not found' } }, { status: 404 })
    }

    if (!['staff', 'provider', 'admin'].includes(userData.role)) {
      return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Insufficient permissions' } }, { status: 403 })
    }

    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')
    const priority = searchParams.get('priority')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    let query = supabase
      .from('tasks')
      .select('*', { count: 'exact' })
      .eq('tenant_id', userData.tenant_id)
      .eq('assigned_to', userData.id)
      .order('priority', { ascending: false })
      .order('due_at', { ascending: true })
      .range(offset, offset + limit - 1)

    if (status) {
      const validStatuses = ['pending', 'in_progress', 'completed', 'cancelled']
      const statuses = status.split(',').filter(s => validStatuses.includes(s))
      if (statuses.length > 0) {
        query = query.in('status', statuses)
      }
    }

    if (priority) {
      const validPriorities = ['low', 'medium', 'high', 'urgent']
      const priorities = priority.split(',').filter(p => validPriorities.includes(p))
      if (priorities.length > 0) {
        query = query.in('priority', priorities)
      }
    }

    const { data: tasks, error, count } = await query

    if (error) {
      return NextResponse.json({ error: { code: 'QUERY_ERROR', message: error.message } }, { status: 500 })
    }

    return NextResponse.json({
      data: tasks,
      total: count || 0,
      offset,
      limit
    })
  } catch (err) {
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } }, { status: 500 })
  }
}

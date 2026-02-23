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
      .select('tenant_id, role')
      .eq('id', user.id)
      .single()

    if (userError || !userData) {
      return NextResponse.json({ error: { code: 'USER_NOT_FOUND', message: 'User profile not found' } }, { status: 404 })
    }

    if (!['staff', 'provider', 'admin'].includes(userData.role)) {
      return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Insufficient permissions' } }, { status: 403 })
    }

    const searchParams = request.nextUrl.searchParams
    const limit = parseInt(searchParams.get('limit') || '20')

    const urgentTasks = supabase
      .from('tasks')
      .select('id, title, priority, due_at, status')
      .eq('tenant_id', userData.tenant_id)
      .eq('priority', 'urgent')
      .in('status', ['pending', 'in_progress'])
      .order('due_at', { ascending: true })
      .limit(limit)

    const criticalAllergies = supabase
      .from('patients')
      .select('id, first_name, last_name, allergies')
      .eq('tenant_id', userData.tenant_id)
      .not('allergies', 'is', null)
      .neq('allergies', '')
      .limit(limit)

    const [tasksResult, allergiesResult] = await Promise.all([urgentTasks, criticalAllergies])

    const alerts = [
      ...(tasksResult.data || []).map(task => ({
        id: `task-${task.id}`,
        type: 'task',
        severity: task.priority,
        title: task.title,
        description: `Due: ${task.due_at ? new Date(task.due_at).toLocaleString() : 'No deadline'}`,
        createdAt: task.due_at || new Date().toISOString(),
        entityId: task.id,
        entityType: 'task'
      })),
      ...(allergiesResult.data || []).map(patient => ({
        id: `allergy-${patient.id}`,
        type: 'allergy',
        severity: 'high',
        title: `${patient.first_name} ${patient.last_name}`,
        description: `Allergies: ${patient.allergies}`,
        createdAt: new Date().toISOString(),
        entityId: patient.id,
        entityType: 'patient'
      }))
    ].sort((a, b) => {
      const severityOrder = { urgent: 0, high: 1, medium: 2, low: 3 }
      return severityOrder[a.severity as keyof typeof severityOrder] - severityOrder[b.severity as keyof typeof severityOrder]
    })

    return NextResponse.json({
      data: alerts.slice(0, limit),
      total: alerts.length
    })
  } catch (err) {
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } }, { status: 500 })
  }
}

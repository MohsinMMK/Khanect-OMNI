import type { SupabaseClient } from '@supabase/supabase-js'

export async function listAlerts(
  supabase: SupabaseClient,
  tenantId: string,
  filters: { limit?: number }
) {
  const limit = filters.limit || 20
  const [tasksResult, allergiesResult] = await Promise.all([
    supabase
      .from('tasks')
      .select('id, title, priority, due_at, status')
      .eq('tenant_id', tenantId)
      .eq('priority', 'urgent')
      .in('status', ['pending', 'in_progress'])
      .order('due_at', { ascending: true })
      .limit(limit),
    supabase
      .from('patients')
      .select('id, first_name, last_name, allergies')
      .eq('tenant_id', tenantId)
      .not('allergies', 'is', null)
      .neq('allergies', '')
      .limit(limit),
  ])

  const alerts = [
    ...(tasksResult.data || []).map((task) => ({
      id: `task-${task.id}`,
      type: 'task' as const,
      severity: task.priority,
      title: task.title,
      description: `Due: ${task.due_at ? new Date(task.due_at).toLocaleString() : 'No deadline'}`,
      createdAt: task.due_at || new Date().toISOString(),
      entityId: task.id,
      entityType: 'task' as const,
    })),
    ...(allergiesResult.data || []).map((patient) => ({
      id: `allergy-${patient.id}`,
      type: 'allergy' as const,
      severity: 'high' as const,
      title: `${patient.first_name} ${patient.last_name}`,
      description: `Allergies: ${patient.allergies}`,
      createdAt: new Date().toISOString(),
      entityId: patient.id,
      entityType: 'patient' as const,
    })),
  ].sort((a, b) => {
    const order: Record<string, number> = { urgent: 0, high: 1, medium: 2, low: 3 }
    return (order[a.severity] ?? 3) - (order[b.severity] ?? 3)
  })

  return { data: alerts.slice(0, limit), total: alerts.length }
}

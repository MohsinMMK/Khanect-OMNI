import type { SupabaseClient } from '@supabase/supabase-js'

export async function listTasks(
  supabase: SupabaseClient,
  tenantId: string,
  userId: string,
  filters: { status?: string[]; priority?: string[]; limit?: number; offset?: number }
) {
  let query = supabase
    .from('tasks')
    .select('*', { count: 'exact' })
    .eq('tenant_id', tenantId)
    .eq('assigned_to', userId)
    .order('priority', { ascending: false })
    .order('due_at', { ascending: true })
    .range(filters.offset || 0, (filters.offset || 0) + (filters.limit || 50) - 1)

  if (filters.status?.length) {
    const validStatuses = ['pending', 'in_progress', 'completed', 'cancelled']
    const statuses = filters.status.filter((s) => validStatuses.includes(s))
    if (statuses.length > 0) query = query.in('status', statuses)
  }
  if (filters.priority?.length) {
    const validPriorities = ['low', 'medium', 'high', 'urgent']
    const priorities = filters.priority.filter((p) => validPriorities.includes(p))
    if (priorities.length > 0) query = query.in('priority', priorities)
  }

  const { data, error, count } = await query
  if (error) throw error
  return {
    data: data || [],
    total: count || 0,
    offset: filters.offset || 0,
    limit: filters.limit || 50,
  }
}

export async function getTask(supabase: SupabaseClient, tenantId: string, id: string) {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('id', id)
    .eq('tenant_id', tenantId)
    .single()
  if (error || !data) throw new Error('Task not found')
  return { data }
}

export async function updateTask(
  supabase: SupabaseClient,
  tenantId: string,
  id: string,
  updates: { status?: string; priority?: string }
) {
  const record: Record<string, unknown> = { updated_at: new Date().toISOString() }
  if (updates.status) {
    const validStatuses = ['pending', 'in_progress', 'completed', 'cancelled']
    if (!validStatuses.includes(updates.status)) throw new Error('Invalid status value')
    record.status = updates.status
    if (updates.status === 'completed') record.completed_at = new Date().toISOString()
  }
  if (updates.priority) {
    const validPriorities = ['low', 'medium', 'high', 'urgent']
    if (!validPriorities.includes(updates.priority)) throw new Error('Invalid priority value')
    record.priority = updates.priority
  }
  const { data, error } = await supabase
    .from('tasks')
    .update(record)
    .eq('id', id)
    .eq('tenant_id', tenantId)
    .select()
    .single()
  if (error || !data) throw new Error('Failed to update task')
  return { data }
}

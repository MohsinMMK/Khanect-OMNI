/**
 * Server-only fulfillment data helpers for web-vite (TanStack Start).
 *
 * All queries explicitly scope data to the provided `tenantId` via
 * `.eq('tenant_id', tenantId)` to enforce tenant isolation at the
 * database query level (defense-in-depth alongside RLS).
 *
 * This file is server-only. Do not import it in client components.
 */
import { createSupabaseServerClient } from '../supabase/server';
// ---------------------------------------------------------------------------
// Helper functions
// ---------------------------------------------------------------------------
function normalizeQueueType(type) {
    const validTypes = ['pharmacy', 'lab', 'diagnostic', 'service'];
    return validTypes.includes(type)
        ? type
        : 'service';
}
function normalizeQueueStatus(status) {
    const validStatuses = ['pending', 'in_progress', 'completed', 'cancelled'];
    return validStatuses.includes(status)
        ? status
        : 'pending';
}
function normalizeQueuePriority(priority) {
    const validPriorities = ['routine', 'urgent', 'stat'];
    return validPriorities.includes(priority)
        ? priority
        : 'routine';
}
function normalizeAlertType(type) {
    const validTypes = ['low_stock', 'urgent_order', 'overdue'];
    return validTypes.includes(type)
        ? type
        : 'overdue';
}
// ---------------------------------------------------------------------------
// fetchFulfillmentBoard
// ---------------------------------------------------------------------------
export async function fetchFulfillmentBoard(tenantId) {
    if (!tenantId) {
        throw new Error('tenantId is required for fulfillment queries');
    }
    const supabase = createSupabaseServerClient();
    const warnings = [];
    // Get queue count
    const { count: queueCount, error: queueCountError } = await supabase
        .from('fulfillment_queue')
        .select('*', { count: 'exact', head: true })
        .eq('tenant_id', tenantId)
        .eq('status', 'pending');
    if (queueCountError)
        warnings.push('queue count');
    // Get alert count
    const { count: alertCount, error: alertCountError } = await supabase
        .from('fulfillment_alerts')
        .select('*', { count: 'exact', head: true })
        .eq('tenant_id', tenantId)
        .eq('resolved', false);
    if (alertCountError)
        warnings.push('alert count');
    // Get completed today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const { count: completedToday, error: completedError } = await supabase
        .from('fulfillment_queue')
        .select('*', { count: 'exact', head: true })
        .eq('tenant_id', tenantId)
        .eq('status', 'completed')
        .gte('updated_at', today.toISOString());
    if (completedError)
        warnings.push('completed count');
    // Get recent queue items
    const { data: queueData, error: queueError } = await supabase
        .from('fulfillment_queue')
        .select('id, type, patient_name, description, status, priority, created_at, assigned_to')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false })
        .limit(5);
    if (queueError)
        warnings.push('recent queue');
    // Get recent alerts
    const { data: alertsData, error: alertsError } = await supabase
        .from('fulfillment_alerts')
        .select('id, title, type, created_at, resolved')
        .eq('tenant_id', tenantId)
        .eq('resolved', false)
        .order('created_at', { ascending: false })
        .limit(5);
    if (alertsError)
        warnings.push('recent alerts');
    const recentQueue = (queueData ?? []).map((row) => ({
        id: row.id,
        type: normalizeQueueType(row.type),
        patient_name: row.patient_name ?? '',
        description: row.description ?? '',
        status: normalizeQueueStatus(row.status),
        priority: normalizeQueuePriority(row.priority),
        created_at: row.created_at,
        assigned_to: row.assigned_to ?? undefined,
    }));
    const recentAlerts = (alertsData ?? []).map((row) => ({
        id: row.id,
        title: row.title ?? '',
        type: normalizeAlertType(row.type),
        created_at: row.created_at,
        resolved: row.resolved ?? false,
    }));
    return {
        stats: {
            queue_count: queueCount ?? 0,
            alert_count: alertCount ?? 0,
            completed_today: completedToday ?? 0,
        },
        recent_queue: recentQueue,
        recent_alerts: recentAlerts,
        warning: warnings.length > 0 ? 'Some board data could not be loaded.' : undefined,
    };
}
// ---------------------------------------------------------------------------
// fetchFulfillmentQueue
// ---------------------------------------------------------------------------
export async function fetchFulfillmentQueue(tenantId) {
    if (!tenantId) {
        throw new Error('tenantId is required for fulfillment queue');
    }
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
        .from('fulfillment_queue')
        .select('id, type, patient_name, description, status, priority, created_at, assigned_to')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false })
        .limit(100);
    if (error) {
        throw new Error(`Failed to load queue: ${error.message}`);
    }
    const items = (data ?? []).map((row) => ({
        id: row.id,
        type: normalizeQueueType(row.type),
        patient_name: row.patient_name ?? '',
        description: row.description ?? '',
        status: normalizeQueueStatus(row.status),
        priority: normalizeQueuePriority(row.priority),
        created_at: row.created_at,
        assigned_to: row.assigned_to ?? undefined,
    }));
    return { items };
}
// ---------------------------------------------------------------------------
// fetchFulfillmentInventory
// ---------------------------------------------------------------------------
export async function fetchFulfillmentInventory(tenantId) {
    if (!tenantId) {
        throw new Error('tenantId is required for fulfillment inventory');
    }
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
        .from('inventory_items')
        .select('id, name, category, quantity, min_quantity, unit, last_restocked')
        .eq('tenant_id', tenantId)
        .order('name', { ascending: true })
        .limit(200);
    if (error) {
        throw new Error(`Failed to load inventory: ${error.message}`);
    }
    const items = (data ?? []).map((row) => ({
        id: row.id,
        name: row.name ?? '',
        category: row.category ?? '',
        quantity: row.quantity ?? 0,
        min_quantity: row.min_quantity ?? 0,
        unit: row.unit ?? '',
        last_restocked: row.last_restocked ?? undefined,
    }));
    return { items };
}
// ---------------------------------------------------------------------------
// fetchFulfillmentAlerts
// ---------------------------------------------------------------------------
export async function fetchFulfillmentAlerts(tenantId) {
    if (!tenantId) {
        throw new Error('tenantId is required for fulfillment alerts');
    }
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
        .from('fulfillment_alerts')
        .select('id, title, type, created_at, resolved')
        .eq('tenant_id', tenantId)
        .eq('resolved', false)
        .order('created_at', { ascending: false })
        .limit(50);
    if (error) {
        throw new Error(`Failed to load alerts: ${error.message}`);
    }
    const items = (data ?? []).map((row) => ({
        id: row.id,
        title: row.title ?? '',
        type: normalizeAlertType(row.type),
        created_at: row.created_at,
        resolved: row.resolved ?? false,
    }));
    return { items };
}

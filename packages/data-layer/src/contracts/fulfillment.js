import * as v from 'valibot';
const UuidSchema = v.pipe(v.string(), v.uuid());
export const FulfillmentQueueItemSchema = v.object({
    id: UuidSchema,
    type: v.picklist(['pharmacy', 'lab', 'diagnostic', 'service']),
    patient_name: v.string(),
    description: v.string(),
    status: v.picklist(['pending', 'in_progress', 'completed', 'cancelled']),
    priority: v.picklist(['routine', 'urgent', 'stat']),
    created_at: v.string(),
    assigned_to: v.optional(UuidSchema),
});
export const InventoryItemSchema = v.object({
    id: UuidSchema,
    name: v.string(),
    category: v.string(),
    quantity: v.number(),
    min_quantity: v.number(),
    unit: v.string(),
    last_restocked: v.optional(v.string()),
});
export const FulfillmentAlertSchema = v.object({
    id: UuidSchema,
    title: v.string(),
    type: v.picklist(['low_stock', 'urgent_order', 'overdue']),
    created_at: v.string(),
    resolved: v.boolean(),
});
export const FulfillmentBoardStatsSchema = v.object({
    queue_count: v.number(),
    alert_count: v.number(),
    completed_today: v.number(),
});
export const FulfillmentQueueResultSchema = v.object({
    items: v.array(FulfillmentQueueItemSchema),
    warning: v.optional(v.string()),
});
export const FulfillmentInventoryResultSchema = v.object({
    items: v.array(InventoryItemSchema),
    warning: v.optional(v.string()),
});
export const FulfillmentAlertsResultSchema = v.object({
    items: v.array(FulfillmentAlertSchema),
    warning: v.optional(v.string()),
});
export const FulfillmentBoardResultSchema = v.object({
    stats: FulfillmentBoardStatsSchema,
    recent_queue: v.array(FulfillmentQueueItemSchema),
    recent_alerts: v.array(FulfillmentAlertSchema),
    warning: v.optional(v.string()),
});

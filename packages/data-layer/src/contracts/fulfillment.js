import * as v from 'valibot';
import { TablePaginationInputSchema, TablePageInfoSchema, TableSortDirectionSchema, } from './table.js';
const UuidSchema = v.pipe(v.string(), v.uuid());
const OptionalSearchSchema = v.optional(v.pipe(v.string(), v.minLength(1)));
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
export const FulfillmentQueueListInputSchema = v.intersect([
    TablePaginationInputSchema,
    v.object({
        search: OptionalSearchSchema,
        sortBy: v.optional(v.picklist(['createdAt', 'priority', 'status', 'patientName'])),
        sortDirection: v.optional(TableSortDirectionSchema),
    }),
]);
export const parseFulfillmentQueueListInput = v.parser(FulfillmentQueueListInputSchema);
export const InventoryItemSchema = v.object({
    id: UuidSchema,
    name: v.string(),
    category: v.string(),
    quantity: v.number(),
    min_quantity: v.number(),
    unit: v.string(),
    last_restocked: v.optional(v.string()),
});
export const FulfillmentInventoryListInputSchema = v.intersect([
    TablePaginationInputSchema,
    v.object({
        search: OptionalSearchSchema,
        sortBy: v.optional(v.picklist(['name', 'category', 'quantity', 'lastRestocked'])),
        sortDirection: v.optional(TableSortDirectionSchema),
    }),
]);
export const parseFulfillmentInventoryListInput = v.parser(FulfillmentInventoryListInputSchema);
export const FulfillmentAlertSchema = v.object({
    id: UuidSchema,
    title: v.string(),
    type: v.picklist(['low_stock', 'urgent_order', 'overdue']),
    created_at: v.string(),
    resolved: v.boolean(),
});
export const FulfillmentAlertListInputSchema = v.intersect([
    TablePaginationInputSchema,
    v.object({
        search: OptionalSearchSchema,
        sortBy: v.optional(v.picklist(['createdAt', 'type', 'resolved'])),
        sortDirection: v.optional(TableSortDirectionSchema),
    }),
]);
export const parseFulfillmentAlertListInput = v.parser(FulfillmentAlertListInputSchema);
export const FulfillmentBoardStatsSchema = v.object({
    queue_count: v.number(),
    alert_count: v.number(),
    completed_today: v.number(),
});
export const FulfillmentQueueResultSchema = v.object({
    items: v.array(FulfillmentQueueItemSchema),
    pageInfo: TablePageInfoSchema,
    warning: v.optional(v.string()),
});
export const FulfillmentInventoryResultSchema = v.object({
    items: v.array(InventoryItemSchema),
    pageInfo: TablePageInfoSchema,
    warning: v.optional(v.string()),
});
export const FulfillmentAlertsResultSchema = v.object({
    items: v.array(FulfillmentAlertSchema),
    pageInfo: TablePageInfoSchema,
    warning: v.optional(v.string()),
});
export const FulfillmentBoardResultSchema = v.object({
    stats: FulfillmentBoardStatsSchema,
    recent_queue: v.array(FulfillmentQueueItemSchema),
    recent_alerts: v.array(FulfillmentAlertSchema),
    warning: v.optional(v.string()),
});

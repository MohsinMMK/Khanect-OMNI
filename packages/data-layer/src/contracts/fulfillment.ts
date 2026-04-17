import * as v from 'valibot'
import {
  TablePaginationInputSchema,
  TablePageInfoSchema,
  TableSortDirectionSchema,
} from './table.js'

const UuidSchema = v.pipe(v.string(), v.uuid())
const OptionalSearchSchema = v.optional(v.pipe(v.string(), v.minLength(1)))

export const FulfillmentQueueItemSchema = v.object({
  id: UuidSchema,
  type: v.picklist(['pharmacy', 'lab', 'diagnostic', 'service', 'prescription', 'requisition']),
  patient_name: v.string(),
  description: v.string(),
  status: v.picklist(['pending', 'in_progress', 'completed', 'cancelled']),
  priority: v.picklist(['routine', 'urgent', 'stat']),
  created_at: v.string(),
  assigned_to: v.optional(UuidSchema),
  source_type: v.optional(v.picklist(['prescription', 'requisition'])),
  ward_name: v.optional(v.string()),
  bed_name: v.optional(v.string()),
  item_name: v.optional(v.string()),
  sku: v.optional(v.string()),
  quantity: v.optional(v.number()),
})
export type FulfillmentQueueItem = v.InferOutput<typeof FulfillmentQueueItemSchema>

export const FulfillmentQueueListInputSchema = v.intersect([
  TablePaginationInputSchema,
  v.object({
    search: OptionalSearchSchema,
    sortBy: v.optional(
      v.picklist(['createdAt', 'priority', 'status', 'patientName'] as const),
    ),
    sortDirection: v.optional(TableSortDirectionSchema),
  }),
])
export type FulfillmentQueueListInput = v.InferOutput<typeof FulfillmentQueueListInputSchema>
export const parseFulfillmentQueueListInput = v.parser(FulfillmentQueueListInputSchema)

export const InventoryItemSchema = v.object({
  id: UuidSchema,
  name: v.string(),
  category: v.string(),
  quantity: v.number(),
  min_quantity: v.number(),
  unit: v.string(),
  last_restocked: v.optional(v.string()),
  reorder_point: v.optional(v.number()),
  reorder_quantity: v.optional(v.number()),
  expiry_date: v.optional(v.string()),
  sku: v.optional(v.string()),
  status: v.optional(v.picklist(['active', 'inactive', 'discontinued'])),
})
export type InventoryItem = v.InferOutput<typeof InventoryItemSchema>

export const FulfillmentInventoryListInputSchema = v.intersect([
  TablePaginationInputSchema,
  v.object({
    search: OptionalSearchSchema,
    sortBy: v.optional(
      v.picklist(['name', 'category', 'quantity', 'lastRestocked'] as const),
    ),
    sortDirection: v.optional(TableSortDirectionSchema),
  }),
])
export type FulfillmentInventoryListInput = v.InferOutput<typeof FulfillmentInventoryListInputSchema>
export const parseFulfillmentInventoryListInput = v.parser(FulfillmentInventoryListInputSchema)

export const FulfillmentAlertSchema = v.object({
  id: UuidSchema,
  title: v.string(),
  type: v.picklist(['low_stock', 'urgent_order', 'overdue', 'expiring_soon', 'expired']),
  created_at: v.string(),
  resolved: v.boolean(),
})
export type FulfillmentAlert = v.InferOutput<typeof FulfillmentAlertSchema>

export const AdjustStockInputSchema = v.object({
  id: UuidSchema,
  newQuantity: v.pipe(v.number(), v.minValue(0)),
  reason: v.picklist(['restock', 'damaged', 'expired', 'correction']),
  notes: v.optional(v.string()),
})
export type AdjustStockInput = v.InferOutput<typeof AdjustStockInputSchema>

export const CreateQueueItemInputSchema = v.object({
  type: v.picklist(['prescription', 'requisition']),
  priority: v.picklist(['routine', 'urgent', 'stat']),
  patientId: v.optional(UuidSchema),
  patientName: v.optional(v.string()),
  wardId: v.optional(UuidSchema),
  wardName: v.optional(v.string()),
  bedName: v.optional(v.string()),
  inventoryId: v.optional(UuidSchema),
  itemName: v.optional(v.string()),
  sku: v.optional(v.string()),
  quantity: v.pipe(v.number(), v.minValue(1)),
  notes: v.optional(v.string()),
})
export type CreateQueueItemInput = v.InferOutput<typeof CreateQueueItemInputSchema>

export const UpdateQueueItemStatusInputSchema = v.object({
  id: UuidSchema,
  status: v.picklist(['pending', 'in_progress', 'completed', 'cancelled']),
})
export type UpdateQueueItemStatusInput = v.InferOutput<typeof UpdateQueueItemStatusInputSchema>

export const AcknowledgeAlertInputSchema = v.object({
  id: UuidSchema,
  status: v.picklist(['acknowledged', 'ordered']),
})
export type AcknowledgeAlertInput = v.InferOutput<typeof AcknowledgeAlertInputSchema>

export const FulfillmentAlertListInputSchema = v.intersect([
  TablePaginationInputSchema,
  v.object({
    search: OptionalSearchSchema,
    sortBy: v.optional(
      v.picklist(['createdAt', 'type', 'resolved'] as const),
    ),
    sortDirection: v.optional(TableSortDirectionSchema),
  }),
])
export type FulfillmentAlertListInput = v.InferOutput<typeof FulfillmentAlertListInputSchema>
export const parseFulfillmentAlertListInput = v.parser(FulfillmentAlertListInputSchema)

export const FulfillmentBoardStatsSchema = v.object({
  queue_count: v.number(),
  alert_count: v.number(),
  completed_today: v.number(),
})
export type FulfillmentBoardStats = v.InferOutput<typeof FulfillmentBoardStatsSchema>

export const FulfillmentQueueResultSchema = v.object({
  items: v.array(FulfillmentQueueItemSchema),
  pageInfo: TablePageInfoSchema,
  warning: v.optional(v.string()),
})
export type FulfillmentQueueResult = v.InferOutput<typeof FulfillmentQueueResultSchema>

export const FulfillmentInventoryResultSchema = v.object({
  items: v.array(InventoryItemSchema),
  pageInfo: TablePageInfoSchema,
  warning: v.optional(v.string()),
})
export type FulfillmentInventoryResult = v.InferOutput<typeof FulfillmentInventoryResultSchema>

export const FulfillmentAlertsResultSchema = v.object({
  items: v.array(FulfillmentAlertSchema),
  pageInfo: TablePageInfoSchema,
  warning: v.optional(v.string()),
})
export type FulfillmentAlertsResult = v.InferOutput<typeof FulfillmentAlertsResultSchema>

export const FulfillmentBoardResultSchema = v.object({
  stats: FulfillmentBoardStatsSchema,
  recent_queue: v.array(FulfillmentQueueItemSchema),
  recent_alerts: v.array(FulfillmentAlertSchema),
  warning: v.optional(v.string()),
})
export type FulfillmentBoardResult = v.InferOutput<typeof FulfillmentBoardResultSchema>

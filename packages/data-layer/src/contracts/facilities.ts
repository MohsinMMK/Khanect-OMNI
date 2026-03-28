import * as v from 'valibot'
import {
  TablePaginationInputSchema,
  TableSortDirectionSchema,
} from './table.js'

const UuidSchema = v.pipe(v.string(), v.uuid())
const OptionalSearchSchema = v.optional(v.pipe(v.string(), v.minLength(1)))

export const FacilitiesJobStatusSchema = v.picklist([
  'pending',
  'in_progress',
  'completed',
  'overdue',
] as const)

export const FacilitiesJobPrioritySchema = v.picklist([
  'low',
  'medium',
  'high',
  'urgent',
] as const)

export const FacilitiesJobSchema = v.object({
  id: UuidSchema,
  title: v.string(),
  description: v.optional(v.string()),
  status: FacilitiesJobStatusSchema,
  priority: FacilitiesJobPrioritySchema,
  assigned_to: v.optional(UuidSchema),
  due_at: v.optional(v.string()),
  created_at: v.string(),
})

export const FacilitiesAlertSeveritySchema = v.picklist([
  'info',
  'warning',
  'critical',
] as const)

export const FacilitiesAlertSchema = v.object({
  id: UuidSchema,
  title: v.string(),
  severity: FacilitiesAlertSeveritySchema,
  created_at: v.string(),
  resolved: v.boolean(),
})

const FacilitiesJobListFieldsSchema = v.object({
  search: OptionalSearchSchema,
  sortBy: v.optional(v.picklist(['createdAt', 'dueAt', 'priority', 'status'] as const)),
  sortDirection: v.optional(TableSortDirectionSchema),
  status: v.optional(v.array(FacilitiesJobStatusSchema)),
  priority: v.optional(v.array(FacilitiesJobPrioritySchema)),
  assignedTo: v.optional(UuidSchema),
})
export const FacilitiesJobListInputSchema = v.intersect([
  TablePaginationInputSchema,
  FacilitiesJobListFieldsSchema,
])

const FacilitiesAlertListFieldsSchema = v.object({
  search: OptionalSearchSchema,
  sortBy: v.optional(v.picklist(['createdAt', 'severity', 'resolved'] as const)),
  sortDirection: v.optional(TableSortDirectionSchema),
  severity: v.optional(v.array(FacilitiesAlertSeveritySchema)),
  resolved: v.optional(v.boolean()),
})
export const FacilitiesAlertListInputSchema = v.intersect([
  TablePaginationInputSchema,
  FacilitiesAlertListFieldsSchema,
])

const FacilitiesHistoryListFieldsSchema = v.object({
  search: OptionalSearchSchema,
  sortBy: v.optional(v.picklist(['createdAt', 'title', 'priority'] as const)),
  sortDirection: v.optional(TableSortDirectionSchema),
  from: v.optional(v.string()),
  to: v.optional(v.string()),
})
export const FacilitiesHistoryListInputSchema = v.intersect([
  TablePaginationInputSchema,
  FacilitiesHistoryListFieldsSchema,
])

export const parseFacilitiesJob = v.parser(FacilitiesJobSchema)
export const safeParseFacilitiesJob = (input: unknown) =>
  v.safeParse(FacilitiesJobSchema, input)

export const parseFacilitiesAlert = v.parser(FacilitiesAlertSchema)
export const safeParseFacilitiesAlert = (input: unknown) =>
  v.safeParse(FacilitiesAlertSchema, input)

export type FacilitiesJobStatus = v.InferOutput<typeof FacilitiesJobStatusSchema>
export type FacilitiesJobPriority = v.InferOutput<typeof FacilitiesJobPrioritySchema>
export type FacilitiesJob = v.InferOutput<typeof FacilitiesJobSchema>
export type FacilitiesAlertSeverity = v.InferOutput<typeof FacilitiesAlertSeveritySchema>
export type FacilitiesAlert = v.InferOutput<typeof FacilitiesAlertSchema>
export type FacilitiesJobListInput = v.InferOutput<typeof FacilitiesJobListInputSchema>
export type FacilitiesAlertListInput = v.InferOutput<typeof FacilitiesAlertListInputSchema>
export type FacilitiesHistoryListInput = v.InferOutput<typeof FacilitiesHistoryListInputSchema>

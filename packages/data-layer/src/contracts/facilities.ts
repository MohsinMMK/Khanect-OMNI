import * as v from 'valibot'

const UuidSchema = v.pipe(v.string(), v.uuid())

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

export const FacilitiesJobListInputSchema = v.object({
  status: v.optional(v.array(FacilitiesJobStatusSchema)),
  priority: v.optional(v.array(FacilitiesJobPrioritySchema)),
  assignedTo: v.optional(UuidSchema),
  limit: v.optional(v.pipe(v.number(), v.minValue(1), v.maxValue(200))),
  offset: v.optional(v.pipe(v.number(), v.minValue(0))),
})

export const FacilitiesAlertListInputSchema = v.object({
  severity: v.optional(v.array(FacilitiesAlertSeveritySchema)),
  resolved: v.optional(v.boolean()),
  limit: v.optional(v.pipe(v.number(), v.minValue(1), v.maxValue(200))),
  offset: v.optional(v.pipe(v.number(), v.minValue(0))),
})

export const FacilitiesHistoryListInputSchema = v.object({
  from: v.optional(v.string()),
  to: v.optional(v.string()),
  limit: v.optional(v.pipe(v.number(), v.minValue(1), v.maxValue(200))),
  offset: v.optional(v.pipe(v.number(), v.minValue(0))),
})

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

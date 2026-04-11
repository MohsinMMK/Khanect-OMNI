import * as v from 'valibot'
import {
  TablePaginationInputSchema,
  TableSortDirectionSchema,
} from './table.js'

const IsoTimestampSchema = v.pipe(
  v.string(),
  v.regex(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/,
    'Expected an ISO-8601 timestamp.',
  ),
)

const UuidSchema = v.pipe(v.string(), v.uuid())
const OptionalUuidSchema = v.optional(UuidSchema)
const OptionalTextSchema = v.optional(v.pipe(v.string(), v.minLength(1)))
const OptionalSearchSchema = v.optional(v.pipe(v.string(), v.minLength(1)))

export const ScheduleEventStatusSchema = v.picklist([
  'scheduled',
  'confirmed',
  'completed',
  'cancelled',
  'no_show',
] as const)

export const ScheduleWindowInputSchema = v.intersect([
  TablePaginationInputSchema,
  v.object({
    from: IsoTimestampSchema,
    to: IsoTimestampSchema,
    providerId: OptionalUuidSchema,
    patientId: OptionalUuidSchema,
    status: v.optional(v.array(ScheduleEventStatusSchema)),
    search: OptionalSearchSchema,
    sortBy: v.optional(
      v.picklist(['scheduledAt', 'status', 'patientName', 'reason'] as const),
    ),
    sortDirection: v.optional(TableSortDirectionSchema),
  }),
])

export const ScheduleEventSchema = v.object({
  id: UuidSchema,
  kind: v.optional(v.picklist(['appointment', 'task'] as const)),
  patientId: OptionalUuidSchema,
  providerId: UuidSchema,
  scheduledAt: IsoTimestampSchema,
  durationMinutes: v.pipe(v.number(), v.minValue(5), v.maxValue(480)),
  status: ScheduleEventStatusSchema,
  reason: OptionalTextSchema,
  notes: OptionalTextSchema,
})

export const ScheduleOptionSchema = v.object({
  id: UuidSchema,
  label: v.pipe(v.string(), v.minLength(1)),
})

export const ScheduleFormOptionsSchema = v.object({
  patients: v.array(ScheduleOptionSchema),
  providers: v.array(ScheduleOptionSchema),
  warning: OptionalTextSchema,
})

export const ScheduleSetStatusInputSchema = v.object({
  id: UuidSchema,
  status: ScheduleEventStatusSchema,
})

export const parseScheduleWindowInput = v.parser(ScheduleWindowInputSchema)
export const parseScheduleEvent = v.parser(ScheduleEventSchema)
export const safeParseScheduleWindowInput = (input: unknown) =>
  v.safeParse(ScheduleWindowInputSchema, input)

export type ScheduleEventStatus = v.InferOutput<typeof ScheduleEventStatusSchema>
export type ScheduleWindowInput = v.InferOutput<typeof ScheduleWindowInputSchema>
export type ScheduleEvent = v.InferOutput<typeof ScheduleEventSchema>
export type ScheduleOption = v.InferOutput<typeof ScheduleOptionSchema>
export type ScheduleFormOptions = v.InferOutput<typeof ScheduleFormOptionsSchema>
export type ScheduleSetStatusInput = v.InferOutput<typeof ScheduleSetStatusInputSchema>

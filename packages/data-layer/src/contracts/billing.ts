import * as v from 'valibot'

const IsoTimestampSchema = v.pipe(
  v.string(),
  v.regex(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/,
    'Expected an ISO-8601 timestamp.',
  ),
)

const UuidSchema = v.pipe(v.string(), v.uuid())
const OptionalTextSchema = v.optional(v.pipe(v.string(), v.minLength(1)))

export const BillingStatusSchema = v.picklist([
  'pending',
  'paid',
  'overdue',
  'cancelled',
] as const)

export const BillingRecordSchema = v.object({
  id: UuidSchema,
  patientName: v.pipe(v.string(), v.minLength(1)),
  description: OptionalTextSchema,
  amount: v.pipe(v.number(), v.minValue(0)),
  status: BillingStatusSchema,
  createdAt: IsoTimestampSchema,
})

export const parseBillingRecord = v.parser(BillingRecordSchema)
export const safeParseBillingRecord = (input: unknown) =>
  v.safeParse(BillingRecordSchema, input)

export type BillingStatus = v.InferOutput<typeof BillingStatusSchema>
export type BillingRecord = v.InferOutput<typeof BillingRecordSchema>

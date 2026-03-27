import * as v from 'valibot'

const IsoTimestampSchema = v.pipe(
  v.string(),
  v.regex(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/,
    'Expected an ISO-8601 timestamp.',
  ),
)

const IsoDateSchema = v.pipe(
  v.string(),
  v.regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected an ISO-8601 date (YYYY-MM-DD).'),
)

const UuidSchema = v.pipe(v.string(), v.uuid())
const OptionalTextSchema = v.optional(v.pipe(v.string(), v.minLength(1)))

export const ComplianceStatusSchema = v.picklist([
  'compliant',
  'non_compliant',
  'pending_review',
] as const)

export const ComplianceItemSchema = v.object({
  id: UuidSchema,
  category: v.pipe(v.string(), v.minLength(1)),
  title: v.pipe(v.string(), v.minLength(1)),
  status: ComplianceStatusSchema,
  lastChecked: IsoTimestampSchema,
  dueDate: IsoDateSchema,
  description: OptionalTextSchema,
})

export const parseComplianceItem = v.parser(ComplianceItemSchema)
export const safeParseComplianceItem = (input: unknown) =>
  v.safeParse(ComplianceItemSchema, input)

export type ComplianceStatus = v.InferOutput<typeof ComplianceStatusSchema>
export type ComplianceItem = v.InferOutput<typeof ComplianceItemSchema>

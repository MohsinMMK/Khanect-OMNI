import * as v from 'valibot'

const IsoTimestampSchema = v.pipe(
  v.string(),
  v.regex(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/,
    'Expected an ISO-8601 timestamp.',
  ),
)

const UuidSchema = v.pipe(v.string(), v.uuid())
const OptionalUuidSchema = v.optional(UuidSchema)

export const DocumentTypeSchema = v.picklist([
  'pdf',
  'image',
  'lab_report',
  'prescription',
  'consent_form',
  'other',
] as const)

export const DocumentSchema = v.object({
  id: UuidSchema,
  name: v.pipe(v.string(), v.minLength(1)),
  type: DocumentTypeSchema,
  patientId: OptionalUuidSchema,
  uploadedBy: v.pipe(v.string(), v.minLength(1)),
  createdAt: IsoTimestampSchema,
  sizeBytes: v.pipe(v.number(), v.minValue(0)),
})

export const parseDocument = v.parser(DocumentSchema)
export const safeParseDocument = (input: unknown) =>
  v.safeParse(DocumentSchema, input)

export type DocumentType = v.InferOutput<typeof DocumentTypeSchema>
export type Document = v.InferOutput<typeof DocumentSchema>

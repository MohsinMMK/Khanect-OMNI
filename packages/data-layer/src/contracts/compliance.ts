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

// --- Mobile summary schemas (Phase 32) ---

export const ConsentStatusValueSchema = v.picklist([
  'granted',
  'pending',
  'revoked',
  'expired',
] as const)

export const ConsentSummarySchema = v.object({
  patient_id: UuidSchema,
  status: ConsentStatusValueSchema,
  date: OptionalTextSchema,
  type: OptionalTextSchema,
  version: OptionalTextSchema,
  purpose: OptionalTextSchema,
})

export const DpdpComplianceStatusSchema = v.picklist([
  'compliant',
  'non_compliant',
  'partial',
] as const)

export const DpdpComplianceSchema = v.object({
  retention_compliant: v.boolean(),
  access_logs_available: v.boolean(),
  last_audit_date: OptionalTextSchema,
  findings: v.optional(v.array(v.string())),
  overall_status: DpdpComplianceStatusSchema,
})

export const AbdmConsentManagerStatusSchema = v.picklist([
  'active',
  'inactive',
  'pending',
] as const)

export const AbdmStatusSchema = v.object({
  health_id_linked: v.boolean(),
  health_id: OptionalTextSchema,
  linkage_date: OptionalTextSchema,
  fhir_compliant: v.boolean(),
  consent_manager_status: AbdmConsentManagerStatusSchema,
})

export const ComplianceSummarySchema = v.object({
  patient_id: UuidSchema,
  consent: ConsentSummarySchema,
  dpdp: DpdpComplianceSchema,
  abdm: AbdmStatusSchema,
  generated_at: v.string(),
})

export const ComplianceSummaryInputSchema = v.object({
  patient_id: UuidSchema,
})

export const parseComplianceSummary = v.parser(ComplianceSummarySchema)
export const safeParseComplianceSummary = (input: unknown) =>
  v.safeParse(ComplianceSummarySchema, input)

export type ConsentStatusValue = v.InferOutput<typeof ConsentStatusValueSchema>
export type ConsentSummary = v.InferOutput<typeof ConsentSummarySchema>
export type DpdpComplianceStatus = v.InferOutput<typeof DpdpComplianceStatusSchema>
export type DpdpCompliance = v.InferOutput<typeof DpdpComplianceSchema>
export type AbdmStatus = v.InferOutput<typeof AbdmStatusSchema>
export type ComplianceSummary = v.InferOutput<typeof ComplianceSummarySchema>
export type ComplianceSummaryInput = v.InferOutput<typeof ComplianceSummaryInputSchema>

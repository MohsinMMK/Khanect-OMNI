import * as v from 'valibot'

const UuidSchema = v.pipe(v.string(), v.uuid())
const OptionalTextSchema = v.optional(v.pipe(v.string(), v.minLength(1)))

// ---- Consent Management ----

export const ConsentPurposeSchema = v.picklist([
  'treatment',
  'research',
  'marketing',
  'data_sharing',
] as const)

export const ConsentStatusSchema = v.picklist([
  'granted',
  'revoked',
  'expired',
  'pending',
] as const)

export const PatientConsentSchema = v.object({
  id: UuidSchema,
  patient_id: UuidSchema,
  purpose: ConsentPurposeSchema,
  status: ConsentStatusSchema,
  granted_at: v.optional(v.string()),
  revoked_at: v.optional(v.string()),
  expires_at: v.optional(v.string()),
  version: v.string(),
  document_url: v.optional(v.string()),
  created_at: v.string(),
  updated_at: v.string(),
})

export const PatientConsentListResponseSchema = v.object({
  consents: v.array(PatientConsentSchema),
})

export const CreateConsentInputSchema = v.object({
  patient_id: UuidSchema,
  purpose: ConsentPurposeSchema,
  version: v.string(),
  document_url: v.optional(v.string()),
})

export const UpdateConsentInputSchema = v.object({
  status: ConsentStatusSchema,
  revoked_at: v.optional(v.string()),
})

// ---- Audit Logs ----

export const AuditEventTypeSchema = v.picklist([
  'data_access',
  'data_modification',
  'consent_change',
  'login',
  'logout',
  'export',
  'anonymization',
] as const)

export const AuditLogEntrySchema = v.object({
  id: UuidSchema,
  tenant_id: UuidSchema,
  user_id: UuidSchema,
  event_type: AuditEventTypeSchema,
  resource_type: v.string(),
  resource_id: v.optional(v.string()),
  action: v.string(),
  ip_address: v.optional(v.string()),
  user_agent: v.optional(v.string()),
  details: v.optional(v.record(v.string(), v.unknown())),
  created_at: v.string(),
})

export const AuditLogListResponseSchema = v.object({
  entries: v.array(AuditLogEntrySchema),
  total: v.number(),
})

export const AuditLogListInputSchema = v.object({
  start_date: v.optional(v.string()),
  end_date: v.optional(v.string()),
  event_type: v.optional(AuditEventTypeSchema),
  user_id: v.optional(UuidSchema),
})

// ---- Compliance Reports ----

export const ComplianceReportTypeSchema = v.picklist([
  'dpdp_quarterly',
  'data_localization',
  'retention_audit',
  'access_audit',
] as const)

export const ComplianceReportSchema = v.object({
  id: UuidSchema,
  tenant_id: UuidSchema,
  report_type: ComplianceReportTypeSchema,
  period_start: v.string(),
  period_end: v.string(),
  status: v.picklist(['generating', 'ready', 'failed'] as const),
  download_url: v.optional(v.string()),
  generated_at: v.optional(v.string()),
  created_at: v.string(),
})

export const ComplianceReportListResponseSchema = v.object({
  reports: v.array(ComplianceReportSchema),
})

export const GenerateReportInputSchema = v.object({
  report_type: ComplianceReportTypeSchema,
  period_start: v.string(),
  period_end: v.string(),
})

// ---- Anonymization ----

export const AnonymizationJobSchema = v.object({
  id: UuidSchema,
  tenant_id: UuidSchema,
  patient_ids: v.array(UuidSchema),
  purpose: v.string(),
  status: v.picklist(['pending', 'running', 'completed', 'failed'] as const),
  record_count: v.optional(v.number()),
  download_url: v.optional(v.string()),
  created_at: v.string(),
  completed_at: v.optional(v.string()),
})

export const AnonymizationJobListResponseSchema = v.object({
  jobs: v.array(AnonymizationJobSchema),
})

export const CreateAnonymizationJobInputSchema = v.object({
  patient_ids: v.array(UuidSchema),
  purpose: v.string(),
})

// ---- Types ----

export type ConsentPurpose = v.InferOutput<typeof ConsentPurposeSchema>
export type ConsentStatus = v.InferOutput<typeof ConsentStatusSchema>
export type PatientConsent = v.InferOutput<typeof PatientConsentSchema>
export type PatientConsentListResponse = v.InferOutput<typeof PatientConsentListResponseSchema>
export type CreateConsentInput = v.InferOutput<typeof CreateConsentInputSchema>
export type UpdateConsentInput = v.InferOutput<typeof UpdateConsentInputSchema>

export type AuditEventType = v.InferOutput<typeof AuditEventTypeSchema>
export type AuditLogEntry = v.InferOutput<typeof AuditLogEntrySchema>
export type AuditLogListResponse = v.InferOutput<typeof AuditLogListResponseSchema>
export type AuditLogListInput = v.InferOutput<typeof AuditLogListInputSchema>

export type ComplianceReportType = v.InferOutput<typeof ComplianceReportTypeSchema>
export type ComplianceReport = v.InferOutput<typeof ComplianceReportSchema>
export type ComplianceReportListResponse = v.InferOutput<typeof ComplianceReportListResponseSchema>
export type GenerateReportInput = v.InferOutput<typeof GenerateReportInputSchema>

export type AnonymizationJob = v.InferOutput<typeof AnonymizationJobSchema>
export type AnonymizationJobListResponse = v.InferOutput<typeof AnonymizationJobListResponseSchema>
export type CreateAnonymizationJobInput = v.InferOutput<typeof CreateAnonymizationJobInputSchema>

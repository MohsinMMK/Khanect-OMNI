import { z } from 'zod'

const appointmentStatusSchema = z.enum([
  'scheduled',
  'confirmed',
  'completed',
  'cancelled',
  'no_show',
])

const taskStatusSchema = z.enum(['pending', 'in_progress', 'completed', 'cancelled'])
const taskPrioritySchema = z.enum(['low', 'medium', 'high', 'urgent'])

const syncEntitySchema = z.enum(['patients', 'appointments', 'tasks', 'staff'])
const mobilePlatformSchema = z.enum(['ios', 'android', 'web'])

const consentPurposeSchema = z.enum([
  'treatment',
  'payment',
  'research',
  'public_health',
  'healthcare_operations',
])

const dataCategorySchema = z.enum([
  'demographic',
  'clinical',
  'diagnostic',
  'prescription',
  'financial',
  'insurance',
])

const accessLevelSchema = z.enum(['read', 'write', 'full'])
const auditEventTypeSchema = z.enum([
  'data_access',
  'consent_granted',
  'consent_revoked',
  'data_export',
  'data_deletion',
  'login',
  'logout',
  'failed_auth',
])

export const scheduleEventsListInputSchema = z.object({
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  provider_id: z.string().uuid().optional(),
  patient_id: z.string().uuid().optional(),
  status: z.array(appointmentStatusSchema).optional(),
  include_tasks: z.boolean().optional(),
  limit: z.number().int().min(1).max(200).optional(),
  offset: z.number().int().min(0).optional(),
})

export const scheduleEventCreateInputSchema = z.object({
  patient_id: z.string().uuid().optional(),
  provider_id: z.string().uuid(),
  scheduled_at: z.string().datetime(),
  duration_minutes: z.number().int().min(5).max(480),
  notes: z.string().max(2000).optional(),
  reason: z.string().max(500).optional(),
  status: z.enum(['scheduled', 'confirmed']).optional(),
})

export const scheduleEventUpdateInputSchema = z
  .object({
    id: z.string().uuid(),
    scheduled_at: z.string().datetime().optional(),
    duration_minutes: z.number().int().min(5).max(480).optional(),
    status: appointmentStatusSchema.optional(),
    notes: z.string().max(2000).optional(),
    reason: z.string().max(500).optional(),
  })
  .superRefine((value, ctx) => {
    if (
      value.scheduled_at === undefined &&
      value.duration_minutes === undefined &&
      value.status === undefined &&
      value.notes === undefined &&
      value.reason === undefined
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'At least one updatable field is required',
      })
    }
  })

export const scheduleEventSetStatusInputSchema = z.object({
  id: z.string().uuid(),
  status: appointmentStatusSchema,
})

export const mobileTasksListInputSchema = z.object({
  status: z.array(taskStatusSchema).optional(),
  priority: z.array(taskPrioritySchema).optional(),
  limit: z.number().int().min(1).max(200).optional(),
  offset: z.number().int().min(0).optional(),
})

export const mobileTaskGetInputSchema = z.object({
  id: z.string().uuid(),
})

export const mobileTaskUpdateInputSchema = z.object({
  id: z.string().uuid(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  lock_version: z.number().int().min(1).optional(),
})

export const mobilePatientsListInputSchema = z.object({
  ward_id: z.string().uuid().optional(),
  status: z.string().optional(),
  limit: z.number().int().min(1).max(200).optional(),
  offset: z.number().int().min(0).optional(),
})

export const mobilePatientGetInputSchema = z.object({
  id: z.string().uuid(),
})

export const mobilePatientClinicalSummaryInputSchema = z.object({
  id: z.string().uuid(),
})

export const mobilePatientCreateInputSchema = z.object({
  first_name: z.string().trim().min(1).max(120),
  last_name: z.string().trim().min(1).max(120),
  date_of_birth: z.string().date().optional(),
  gender: z.enum(['male', 'female', 'other', 'unknown']),
  phone: z.string().trim().min(3).max(32),
  email: z.string().trim().email().max(320).optional(),
  address: z.string().trim().max(500).optional(),
  emergency_contact_name: z.string().trim().max(120).optional(),
  emergency_contact_phone: z.string().trim().max(32).optional(),
  blood_group: z.string().trim().max(10).optional(),
  allergies: z
    .union([z.string().trim().max(1000), z.array(z.string().trim().max(120)).max(20)])
    .optional(),
})

export const mobileWardsListInputSchema = z.object({})

export const mobileAlertsListInputSchema = z.object({
  limit: z.number().int().min(1).max(100).optional(),
})

export const mobileScanLookupInputSchema = z.object({
  barcode: z.string().min(1),
})

export const mobileSyncDeltaInputSchema = z.object({
  last_sync_at: z.string().datetime().optional(),
  entities: z.array(syncEntitySchema).min(1),
  limit: z.number().int().min(1).max(500).optional(),
  cursor: z.string().optional(),
})

export const mobileUploadInitInputSchema = z.object({
  filename: z.string().min(1).max(255),
  mime_type: z.string().min(1).max(100),
  size: z.number().int().min(1).max(50 * 1024 * 1024),
})

export const mobileUploadStatusInputSchema = z.object({
  id: z.string().uuid(),
})

export const mobilePushRegisterInputSchema = z.object({
  token: z.string().min(1),
  platform: mobilePlatformSchema,
  device_info: z.record(z.string(), z.string()).optional(),
})

export const mobilePushUnregisterInputSchema = z.object({
  token: z.string().min(1),
})

// Billing schemas
const invoiceStatusSchema = z.enum([
  'draft',
  'sent',
  'partial',
  'paid',
  'overdue',
  'cancelled',
  'refunded',
])

const paymentStatusSchema = z.enum(['pending', 'completed', 'failed', 'refunded'])
const paymentMethodSchema = z.enum([
  'cash',
  'card',
  'upi',
  'bank_transfer',
  'insurance',
  'wallet',
  'other',
])

export const mobilePatientBillingSummaryInputSchema = z.object({
  id: z.string().uuid(),
})

const mobileInvoiceSchema = z.object({
  id: z.string(),
  invoice_number: z.string(),
  invoice_date: z.string(),
  due_date: z.string(),
  total_amount: z.number(),
  amount_paid: z.number(),
  balance_due: z.number(),
  status: invoiceStatusSchema,
  currency: z.string(),
})

const mobilePaymentSchema = z.object({
  id: z.string(),
  amount: z.number(),
  method: paymentMethodSchema,
  payment_date: z.string(),
  status: paymentStatusSchema,
})

const mobileBillingSummarySchema = z.object({
  patient_id: z.string(),
  display_name: z.string(),
  current_balance: z.number(),
  total_invoiced: z.number(),
  total_paid: z.number(),
  invoices: z.array(mobileInvoiceSchema),
  payments: z.array(mobilePaymentSchema),
  summary: z.string(),
  disclaimer: z.string(),
})

export const mobilePatientBillingSummaryResponseSchema = z.object({
  data: mobileBillingSummarySchema,
})

export const abdmAuditListInputSchema = z.object({
  patient_id: z.string().uuid().optional(),
  event_type: auditEventTypeSchema.optional(),
  date_from: z.string().datetime().optional(),
  date_to: z.string().datetime().optional(),
  limit: z.number().int().min(1).max(1000).optional(),
})

export const abdmConsentRequestInputSchema = z.object({
  patient_id: z.string().uuid(),
  purpose: consentPurposeSchema,
  purpose_description: z.string().min(10).max(500),
  data_categories: z.array(dataCategorySchema).min(1),
  access_level: accessLevelSchema,
  valid_until: z.string().datetime(),
})

// Phase 21 ABDM linking schemas
const abdmLinkingStatusSchema = z.enum([
  'unlinked',
  'linking',
  'consent_pending',
  'records_syncing',
  'ready',
  'error',
])

const abdmLinkAuthModeSchema = z.enum(['MOBILE_OTP', 'AADHAAR_OTP', 'DEMOGRAPHICS'])

export const abdmLinkAuthModesInputSchema = z.object({
  patient_id: z.string().uuid(),
  abha_number: z.string().trim().min(1),
})

export const abdmLinkOtpInitiateInputSchema = z.object({
  patient_id: z.string().uuid(),
  abha_number: z.string().trim().min(1),
  auth_mode: abdmLinkAuthModeSchema,
})

export const abdmLinkOtpSubmitInputSchema = z.object({
  patient_id: z.string().uuid(),
  transaction_id: z.string().trim().min(1),
  otp: z.string().trim().min(4).max(10),
})

export const abdmLinkConfirmInputSchema = z.object({
  patient_id: z.string().uuid(),
  transaction_id: z.string().trim().min(1),
  link_reference: z.string().trim().min(1),
})

export const abdmConsentCreateInputSchema = abdmConsentRequestInputSchema

export const abdmConsentPollInputSchema = z.object({
  id: z.string().uuid(),
})

export const abdmConsentListInputSchema = z.object({
  patient_id: z.string().uuid(),
  status: z
    .enum(['REQUESTED', 'GRANTED', 'DENIED', 'REVOKED', 'EXPIRED'])
    .optional(),
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
})

export const abdmLinkTransactionSchema = z.object({
  transaction_id: z.string(),
  abha_number: z.string(),
  auth_modes: z.array(abdmLinkAuthModeSchema),
  selected_auth_mode: abdmLinkAuthModeSchema.optional(),
  status: z.enum(['discovered', 'otp_requested', 'otp_verified', 'linked', 'error']),
  link_reference: z.string().optional(),
  expires_at: z.string().datetime().optional(),
})

export const abdmPatientStatusSchema = z.object({
  patient_id: z.string().uuid(),
  status: abdmLinkingStatusSchema,
  abha_number: z.string().optional(),
  abha_address: z.string().optional(),
  consent_status: z
    .enum(['REQUESTED', 'GRANTED', 'DENIED', 'REVOKED', 'EXPIRED'])
    .optional(),
  last_error: z.string().optional(),
  link_transaction: abdmLinkTransactionSchema.optional(),
})

// Patient consent view schemas for the patient-facing approval route
export const abdmPatientViewInputSchema = z.object({
  id: z.string().uuid(),
})

export const abdmPatientApproveInputSchema = z.object({
  id: z.string().uuid(),
})

const consentIdSchema = z.object({
  id: z.string().uuid(),
})

export const abdmConsentGetInputSchema = consentIdSchema
export const abdmConsentGrantInputSchema = consentIdSchema

export const abdmConsentRevokeInputSchema = consentIdSchema.extend({
  reason: z.string().optional(),
})

export const abdmHealthRecordsDiscoverInputSchema = z.object({
  patient_id: z.string().uuid(),
  hip_id: z.string().optional(),
})

export const abdmHealthRecordsFetchInputSchema = z.object({
  patient_id: z.string().uuid(),
  consent_id: z.string().uuid(),
  date_from: z.string().datetime().optional(),
  date_to: z.string().datetime().optional(),
})

// Clinical workspace schemas
export const mobileRecordVitalInputLegacySchema = z.object({
  patient_id: z.string().uuid(),
  temperature: z.number().optional(),
  blood_pressure: z.string().optional(),
  pulse: z.number().optional(),
  respiratory_rate: z.number().optional(),
  spo2: z.number().optional(),
  notes: z.string().optional(),
})

export const mobileRecordVitalInputSchema = z.object({
  patient_id: z.string().uuid(),
  temperature_c: z.number().optional(),
  systolic_bp: z.number().optional(),
  diastolic_bp: z.number().optional(),
  pulse_bpm: z.number().optional(),
  respiratory_rate_bpm: z.number().optional(),
  oxygen_saturation_pct: z.number().optional(),
  notes: z.string().optional(),
  cvp: z.number().optional(),
  etco2: z.number().optional(),
  fio2: z.number().optional(),
  peep: z.number().optional(),
  gcs_total: z.number().int().min(3).max(15).optional(),
  gcs_eye: z.number().int().min(1).max(4).optional(),
  gcs_verbal: z.number().int().min(1).max(5).optional(),
  gcs_motor: z.number().int().min(1).max(6).optional(),
  admission_id: z.string().uuid().optional(),
  bed_id: z.string().uuid().optional(),
  source: z.string().optional(),
})

export const mobileVitalResponseSchema = z.object({
  data: z.object({
    id: z.string(),
    recorded_at: z.string(),
    temperature_c: z.number().nullable().optional(),
    systolic_bp: z.number().nullable().optional(),
    diastolic_bp: z.number().nullable().optional(),
    pulse_bpm: z.number().nullable().optional(),
    respiratory_rate_bpm: z.number().nullable().optional(),
    oxygen_saturation_pct: z.number().nullable().optional(),
    notes: z.string().nullable().optional(),
    cvp: z.number().nullable().optional(),
    etco2: z.number().nullable().optional(),
    fio2: z.number().nullable().optional(),
    peep: z.number().nullable().optional(),
    gcs_total: z.number().nullable().optional(),
    gcs_eye: z.number().nullable().optional(),
    gcs_verbal: z.number().nullable().optional(),
    gcs_motor: z.number().nullable().optional(),
    admission_id: z.string().nullable().optional(),
    bed_id: z.string().nullable().optional(),
    source: z.string().nullable().optional(),
  }),
})

export const mobileAddClinicalNoteInputSchema = z.object({
  patient_id: z.string().uuid(),
  note_type: z.enum(['progress', 'assessment', 'plan', 'consult', 'discharge']),
  title: z.string().min(1).max(200),
  body: z.string().min(1),
})

export const mobileUpdateClinicalNoteInputSchema = z.object({
  id: z.string().uuid(),
  patient_id: z.string().uuid(),
  title: z.string().min(1).max(200),
  body: z.string().min(1),
})

export const mobileClinicalNoteResponseSchema = z.object({
  data: z.object({
    id: z.string(),
    recorded_at: z.string(),
    note_type: z.string(),
    title: z.string(),
    body: z.string(),
    author_id: z.string().nullable().optional(),
    author_name: z.string().nullable().optional(),
  }),
})

export const mobileListDiagnosesInputSchema = z.object({
  patient_id: z.string().uuid(),
})

export const mobileDiagnosisSchema = z.object({
  id: z.string(),
  recorded_at: z.string(),
  code: z.string().nullable().optional(),
  system: z.string().nullable().optional(),
  label: z.string(),
  status: z.string(),
  notes: z.string().nullable().optional(),
})

export const mobileListDiagnosesResponseSchema = z.object({
  data: z.array(mobileDiagnosisSchema),
})

export const mobileListMedicationsInputSchema = z.object({
  patient_id: z.string().uuid(),
})

export const mobileMedicationSchema = z.object({
  id: z.string(),
  prescribed_at: z.string(),
  name: z.string(),
  generic_name: z.string().nullable().optional(),
  dosage: z.string().nullable().optional(),
  frequency: z.string().nullable().optional(),
  route: z.string().nullable().optional(),
  duration_days: z.number().nullable().optional(),
  status: z.string(),
  instructions: z.string().nullable().optional(),
  prescriber_name: z.string().nullable().optional(),
})

export const mobileListMedicationsResponseSchema = z.object({
  data: z.array(mobileMedicationSchema),
  warning: z.string().optional(),
})

export const mobileMarkMedicationAdministeredInputSchema = z.object({
  id: z.string().uuid(),
  patient_id: z.string().uuid(),
})

export const mobileMarkMedicationAdministeredResponseSchema = z.object({
  data: mobileMedicationSchema,
})

// ICU schemas
export const icuVitalInputSchema = z.object({
  patient_id: z.string().uuid(),
  admission_id: z.string().uuid().optional(),
  bed_id: z.string().uuid().optional(),
  source: z.enum(['manual', 'device', 'integration']).optional(),
  temperature_c: z.number().optional(),
  pulse_bpm: z.number().int().optional(),
  systolic_bp: z.number().int().optional(),
  diastolic_bp: z.number().int().optional(),
  oxygen_saturation_pct: z.number().optional(),
  respiratory_rate_bpm: z.number().int().optional(),
  cvp: z.number().optional(),
  etco2: z.number().optional(),
  fio2: z.number().optional(),
  peep: z.number().optional(),
  gcs_total: z.number().int().min(3).max(15).optional(),
  gcs_eye: z.number().int().min(1).max(4).optional(),
  gcs_verbal: z.number().int().min(1).max(5).optional(),
  gcs_motor: z.number().int().min(1).max(6).optional(),
  notes: z.string().max(1000).optional(),
})

export const alarmThresholdSchema = z.object({
  id: z.string(),
  vital_type: z.string(),
  min_value: z.number().nullable().optional(),
  max_value: z.number().nullable().optional(),
  severity: z.enum(['warning', 'critical']),
  enabled: z.boolean(),
})

export const icuAlarmSchema = z.object({
  id: z.string(),
  patient_id: z.string(),
  vital_type: z.string(),
  vital_value: z.number(),
  threshold_value: z.number().nullable().optional(),
  threshold_type: z.enum(['min', 'max']),
  severity: z.enum(['warning', 'critical']),
  status: z.enum(['active', 'acknowledged', 'resolved']),
  created_at: z.string(),
})

// Compliance schemas
export const consentStatusSchema = z.object({
  patient_id: z.string().uuid(),
  status: z.enum(['granted', 'pending', 'revoked', 'expired']),
  date: z.string().datetime().optional(),
  type: z.string().optional(),
  version: z.string().optional(),
  purpose: z.string().optional(),
})

export const dpdpComplianceSchema = z.object({
  retention_compliant: z.boolean(),
  access_logs_available: z.boolean(),
  last_audit_date: z.string().datetime().optional(),
  findings: z.array(z.string()).optional(),
  overall_status: z.enum(['compliant', 'non_compliant', 'partial']),
})

export const abdmStatusSchema = z.object({
  health_id_linked: z.boolean(),
  health_id: z.string().optional(),
  linkage_date: z.string().datetime().optional(),
  fhir_compliant: z.boolean(),
  consent_manager_status: z.enum(['active', 'inactive', 'pending']),
})

export const patientComplianceSummarySchema = z.object({
  patient_id: z.string().uuid(),
  consent: consentStatusSchema,
  dpdp: dpdpComplianceSchema,
  abdm: abdmStatusSchema,
  generated_at: z.string().datetime(),
})

export const complianceSummaryInputSchema = z.object({
  patient_id: z.string().uuid(),
})

export type ConsentStatus = z.infer<typeof consentStatusSchema>
export type DPDPCompliance = z.infer<typeof dpdpComplianceSchema>
export type ABDMStatus = z.infer<typeof abdmStatusSchema>
export type PatientComplianceSummary = z.infer<typeof patientComplianceSummarySchema>
export type ComplianceSummaryInput = z.infer<typeof complianceSummaryInputSchema>

export type ScheduleEventsListInput = z.infer<typeof scheduleEventsListInputSchema>
export type ScheduleEventCreateInput = z.infer<typeof scheduleEventCreateInputSchema>
export type ScheduleEventUpdateInput = z.infer<typeof scheduleEventUpdateInputSchema>
export type ScheduleEventSetStatusInput = z.infer<typeof scheduleEventSetStatusInputSchema>
export type MobileTasksListInput = z.infer<typeof mobileTasksListInputSchema>
export type MobileTaskGetInput = z.infer<typeof mobileTaskGetInputSchema>
export type MobileTaskUpdateInput = z.infer<typeof mobileTaskUpdateInputSchema>
export type MobilePatientsListInput = z.infer<typeof mobilePatientsListInputSchema>
export type MobilePatientGetInput = z.infer<typeof mobilePatientGetInputSchema>
export type MobilePatientClinicalSummaryInput = z.infer<typeof mobilePatientClinicalSummaryInputSchema>
export type MobilePatientCreateInput = z.infer<typeof mobilePatientCreateInputSchema>
export type MobileWardsListInput = z.infer<typeof mobileWardsListInputSchema>
export type MobileAlertsListInput = z.infer<typeof mobileAlertsListInputSchema>
export type MobileScanLookupInput = z.infer<typeof mobileScanLookupInputSchema>
export type MobileSyncDeltaInput = z.infer<typeof mobileSyncDeltaInputSchema>
export type MobileUploadInitInput = z.infer<typeof mobileUploadInitInputSchema>
export type MobileUploadStatusInput = z.infer<typeof mobileUploadStatusInputSchema>
export type MobilePushRegisterInput = z.infer<typeof mobilePushRegisterInputSchema>
export type MobilePushUnregisterInput = z.infer<typeof mobilePushUnregisterInputSchema>
export type AbdmLinkAuthModesInput = z.infer<typeof abdmLinkAuthModesInputSchema>
export type AbdmLinkOtpInitiateInput = z.infer<typeof abdmLinkOtpInitiateInputSchema>
export type AbdmLinkOtpSubmitInput = z.infer<typeof abdmLinkOtpSubmitInputSchema>
export type AbdmLinkConfirmInput = z.infer<typeof abdmLinkConfirmInputSchema>
export type AbdmConsentCreateInput = z.infer<typeof abdmConsentCreateInputSchema>
export type AbdmConsentPollInput = z.infer<typeof abdmConsentPollInputSchema>
export type AbdmConsentListInput = z.infer<typeof abdmConsentListInputSchema>
export type AbdmLinkTransaction = z.infer<typeof abdmLinkTransactionSchema>
export type AbdmPatientStatus = z.infer<typeof abdmPatientStatusSchema>

// Clinical workspace types
export type MobileRecordVitalInput = z.infer<typeof mobileRecordVitalInputSchema>
export type MobileVitalResponse = z.infer<typeof mobileVitalResponseSchema>
export type MobileAddClinicalNoteInput = z.infer<typeof mobileAddClinicalNoteInputSchema>
export type MobileUpdateClinicalNoteInput = z.infer<typeof mobileUpdateClinicalNoteInputSchema>
export type MobileClinicalNoteResponse = z.infer<typeof mobileClinicalNoteResponseSchema>
export type MobileListDiagnosesInput = z.infer<typeof mobileListDiagnosesInputSchema>
export type MobileDiagnosis = z.infer<typeof mobileDiagnosisSchema>
export type MobileListDiagnosesResponse = z.infer<typeof mobileListDiagnosesResponseSchema>
export type MobileListMedicationsInput = z.infer<typeof mobileListMedicationsInputSchema>
export type MobileMedication = z.infer<typeof mobileMedicationSchema>
export type MobileListMedicationsResponse = z.infer<typeof mobileListMedicationsResponseSchema>
export type MobileMarkMedicationAdministeredInput = z.infer<typeof mobileMarkMedicationAdministeredInputSchema>
export type MobileMarkMedicationAdministeredResponse = z.infer<typeof mobileMarkMedicationAdministeredResponseSchema>

export type IcuVitalInput = z.infer<typeof icuVitalInputSchema>
export type AlarmThreshold = z.infer<typeof alarmThresholdSchema>
export type IcuAlarm = z.infer<typeof icuAlarmSchema>

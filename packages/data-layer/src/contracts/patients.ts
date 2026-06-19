import * as v from 'valibot'
import {
  TablePaginationInputSchema,
  TableSortDirectionSchema,
} from './table.js'
import { DocumentSchema } from './documents.js'

const UuidSchema = v.pipe(v.string(), v.uuid())
const OptionalTextSchema = v.optional(v.pipe(v.string(), v.minLength(1)))
const OptionalSearchSchema = v.optional(v.pipe(v.string(), v.minLength(1)))
const OptionalNullableTextSchema = v.optional(v.nullable(v.string()))

export const PatientSchema = v.object({
  id: UuidSchema,
  first_name: v.string(),
  last_name: v.string(),
  date_of_birth: OptionalTextSchema,
  gender: OptionalTextSchema,
  phone: OptionalTextSchema,
  email: OptionalTextSchema,
  abha_id: OptionalTextSchema,
  created_at: v.string(),
})

// Mobile patient appointment summary (nested in patient detail)
export const PatientAppointmentSummarySchema = v.object({
  id: v.string(),
  scheduled_at: v.string(),
  status: v.string(),
  reason: OptionalNullableTextSchema,
  notes: OptionalNullableTextSchema,
})

// Mobile patient task summary (nested in patient detail)
export const PatientTaskSummarySchema = v.object({
  id: v.string(),
  title: v.string(),
  status: v.string(),
  priority: v.string(),
  due_at: OptionalNullableTextSchema,
})

// Mobile current bed (nested in patient detail)
export const PatientCurrentBedSchema = v.optional(
  v.nullable(
    v.object({
      id: v.string(),
      bed_number: v.string(),
      ward_id: v.string(),
      status: v.string(),
    }),
  ),
)

export const PatientDetailSchema = v.intersect([
  PatientSchema,
  v.object({
    address: OptionalNullableTextSchema,
    emergency_contact: OptionalNullableTextSchema,
    // Extended mobile staff chart fields
    emergency_contact_name: OptionalNullableTextSchema,
    emergency_contact_phone: OptionalNullableTextSchema,
    blood_group: OptionalNullableTextSchema,
    allergies: OptionalNullableTextSchema,
    medical_history: OptionalNullableTextSchema,
    updated_at: v.optional(v.string()),
    appointments: v.optional(v.array(PatientAppointmentSummarySchema)),
    tasks: v.optional(v.array(PatientTaskSummarySchema)),
    currentBed: PatientCurrentBedSchema,
  }),
])

export const PatientListInputSchema = v.intersect([
  TablePaginationInputSchema,
  v.object({
    search: OptionalSearchSchema,
    sortBy: v.optional(
      v.picklist(['name', 'email', 'createdAt'] as const),
    ),
    sortDirection: v.optional(TableSortDirectionSchema),
  }),
])

export const PatientByIdInputSchema = v.object({
  id: UuidSchema,
})

const OptionalNumberSchema = v.optional(v.nullable(v.number()))

export const PatientVitalSchema = v.object({
  id: UuidSchema,
  recordedAt: v.string(),
  temperatureC: OptionalNumberSchema,
  pulseBpm: OptionalNumberSchema,
  systolicBp: OptionalNumberSchema,
  diastolicBp: OptionalNumberSchema,
  oxygenSaturationPct: OptionalNumberSchema,
  respiratoryRateBpm: OptionalNumberSchema,
  notes: OptionalNullableTextSchema,
})

export const PatientLabResultSchema = v.object({
  id: UuidSchema,
  resultedAt: v.string(),
  testName: v.string(),
  status: v.string(),
  resultValue: OptionalNullableTextSchema,
  referenceRange: OptionalNullableTextSchema,
  unit: OptionalNullableTextSchema,
  interpretation: OptionalNullableTextSchema,
  notes: OptionalNullableTextSchema,
})

export const PatientDiagnosisSchema = v.object({
  id: UuidSchema,
  recordedAt: v.string(),
  code: OptionalNullableTextSchema,
  system: OptionalNullableTextSchema,
  label: v.string(),
  status: v.string(),
  notes: OptionalNullableTextSchema,
})

export const PatientImagingStudySchema = v.object({
  id: UuidSchema,
  performedAt: v.string(),
  modality: v.string(),
  title: v.string(),
  status: v.string(),
  reportSummary: OptionalNullableTextSchema,
  documentId: v.optional(v.nullable(UuidSchema)),
})

export const PatientClinicalNoteSchema = v.object({
  id: UuidSchema,
  recordedAt: v.string(),
  authorName: OptionalNullableTextSchema,
  authorId: v.optional(v.nullable(UuidSchema)),
  noteType: v.string(),
  title: v.string(),
  body: v.string(),
})

export const PatientAbdmStatusSchema = v.object({
  linked: v.boolean(),
  abhaNumber: OptionalNullableTextSchema,
  abhaAddress: OptionalNullableTextSchema,
  kycStatus: OptionalNullableTextSchema,
  consentStatus: OptionalNullableTextSchema,
})

export const PatientRecordDetailSchema = v.object({
  patient: PatientDetailSchema,
  appointments: v.array(PatientAppointmentSummarySchema),
  documents: v.array(DocumentSchema),
  tasks: v.array(PatientTaskSummarySchema),
  vitals: v.array(PatientVitalSchema),
  labResults: v.array(PatientLabResultSchema),
  diagnoses: v.array(PatientDiagnosisSchema),
  imagingStudies: v.array(PatientImagingStudySchema),
  clinicalNotes: v.array(PatientClinicalNoteSchema),
  abdm: PatientAbdmStatusSchema,
  warnings: v.array(v.string()),
})

export const parsePatient = v.parser(PatientSchema)
export const parsePatientListInput = v.parser(PatientListInputSchema)
export const safeParsePatient = (input: unknown) => v.safeParse(PatientSchema, input)

export type Patient = v.InferOutput<typeof PatientSchema>
export type PatientDetail = v.InferOutput<typeof PatientDetailSchema>
export type PatientAppointmentSummary = v.InferOutput<typeof PatientAppointmentSummarySchema>
export type PatientTaskSummary = v.InferOutput<typeof PatientTaskSummarySchema>
export type PatientListInput = v.InferOutput<typeof PatientListInputSchema>
export type PatientByIdInput = v.InferOutput<typeof PatientByIdInputSchema>
export type PatientVital = v.InferOutput<typeof PatientVitalSchema>
export type PatientLabResult = v.InferOutput<typeof PatientLabResultSchema>
export type PatientDiagnosis = v.InferOutput<typeof PatientDiagnosisSchema>
export type PatientImagingStudy = v.InferOutput<typeof PatientImagingStudySchema>
export type PatientClinicalNote = v.InferOutput<typeof PatientClinicalNoteSchema>
export type PatientAbdmStatus = v.InferOutput<typeof PatientAbdmStatusSchema>
export type PatientRecordDetail = v.InferOutput<typeof PatientRecordDetailSchema>

// --- Mutation schemas (Phase 31) ---

export const CreatePatientInputSchema = v.object({
  first_name: v.pipe(v.string(), v.minLength(1, 'First name is required'), v.maxLength(100, 'First name too long')),
  last_name: v.pipe(v.string(), v.minLength(1, 'Last name is required'), v.maxLength(100, 'Last name too long')),
  date_of_birth: v.optional(v.pipe(v.string(), v.isoDate('Use YYYY-MM-DD format'))),
  gender: v.optional(v.picklist(['male', 'female', 'other', 'prefer_not_to_say'])),
  phone: v.optional(v.pipe(v.string(), v.minLength(10, 'Phone number too short'), v.maxLength(15, 'Phone number too long'))),
  email: v.optional(v.pipe(v.string(), v.email('Enter a valid email'))),
  abha_id: v.optional(v.pipe(v.string(), v.minLength(1))),
  address: v.optional(v.pipe(v.string(), v.minLength(1))),
  emergency_contact: v.optional(v.pipe(v.string(), v.minLength(1))),
})

export const UpdatePatientInputSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
  first_name: v.optional(v.pipe(v.string(), v.minLength(1, 'First name is required'), v.maxLength(100))),
  last_name: v.optional(v.pipe(v.string(), v.minLength(1, 'Last name is required'), v.maxLength(100))),
  date_of_birth: v.optional(v.pipe(v.string(), v.isoDate('Use YYYY-MM-DD format'))),
  gender: v.optional(v.picklist(['male', 'female', 'other', 'prefer_not_to_say'])),
  phone: v.optional(v.pipe(v.string(), v.minLength(10), v.maxLength(15))),
  email: v.optional(v.pipe(v.string(), v.email('Enter a valid email'))),
  abha_id: v.optional(v.pipe(v.string(), v.minLength(1))),
  address: v.optional(v.pipe(v.string(), v.minLength(1))),
  emergency_contact: v.optional(v.pipe(v.string(), v.minLength(1))),
})

export type CreatePatientInput = v.InferOutput<typeof CreatePatientInputSchema>
export type UpdatePatientInput = v.InferOutput<typeof UpdatePatientInputSchema>

// --- Clinical workspace mutation schemas (Phase 02 premium upgrade) ---

export const PatientMedicationSchema = v.object({
  id: UuidSchema,
  prescribedAt: v.string(),
  name: v.string(),
  genericName: OptionalNullableTextSchema,
  dosage: OptionalNullableTextSchema,
  frequency: OptionalNullableTextSchema,
  route: OptionalNullableTextSchema,
  durationDays: v.optional(v.nullable(v.number())),
  status: v.string(),
  instructions: OptionalNullableTextSchema,
  prescriberName: OptionalNullableTextSchema,
})

const OptionalIcuGcsTotalSchema = v.optional(v.pipe(v.number(), v.integer(), v.minValue(3), v.maxValue(15)))
const OptionalIcuGcsEyeSchema = v.optional(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(4)))
const OptionalIcuGcsVerbalSchema = v.optional(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(5)))
const OptionalIcuGcsMotorSchema = v.optional(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(6)))

export const CreatePatientVitalInputSchema = v.object({
  patientId: UuidSchema,
  temperatureC: v.optional(v.number()),
  pulseBpm: v.optional(v.number()),
  systolicBp: v.optional(v.number()),
  diastolicBp: v.optional(v.number()),
  oxygenSaturationPct: v.optional(v.number()),
  respiratoryRateBpm: v.optional(v.number()),
  notes: v.optional(v.string()),
  cvp: v.optional(v.number()),
  etco2: v.optional(v.number()),
  fio2: v.optional(v.number()),
  peep: v.optional(v.number()),
  gcsTotal: OptionalIcuGcsTotalSchema,
  gcsEye: OptionalIcuGcsEyeSchema,
  gcsVerbal: OptionalIcuGcsVerbalSchema,
  gcsMotor: OptionalIcuGcsMotorSchema,
  admissionId: v.optional(UuidSchema),
  bedId: v.optional(UuidSchema),
  source: v.optional(v.string()),
})

export const MarkMedicationAdministeredInputSchema = v.object({
  id: UuidSchema,
  patientId: UuidSchema,
})

export const CreatePatientClinicalNoteInputSchema = v.object({
  patientId: UuidSchema,
  noteType: v.picklist(['progress', 'assessment', 'plan', 'consult', 'discharge']),
  title: v.pipe(v.string(), v.minLength(1), v.maxLength(200)),
  body: v.pipe(v.string(), v.minLength(1)),
})

export const CreatePatientDiagnosisInputSchema = v.object({
  patientId: UuidSchema,
  label: v.pipe(v.string(), v.minLength(1), v.maxLength(200)),
  code: v.optional(v.string()),
  system: v.optional(v.picklist(['ICD-10', 'ICD-11', 'SNOMED'])),
  status: v.optional(v.picklist(['active', 'resolved', 'inactive'])),
  notes: v.optional(v.string()),
})

export const CreatePatientMedicationInputSchema = v.object({
  patientId: UuidSchema,
  name: v.pipe(v.string(), v.minLength(1)),
  dosage: v.optional(v.string()),
  frequency: v.optional(v.string()),
  route: v.optional(v.picklist(['Oral', 'IV', 'IM', 'Subcutaneous', 'Topical', 'Inhaled'])),
  durationDays: v.optional(v.number()),
  instructions: v.optional(v.string()),
})

export const UpdatePatientDiagnosisInputSchema = v.object({
  id: UuidSchema,
  patientId: UuidSchema,
  status: v.picklist(['active', 'resolved', 'inactive']),
})

export const UpdatePatientClinicalNoteInputSchema = v.object({
  id: UuidSchema,
  patientId: UuidSchema,
  title: v.pipe(v.string(), v.minLength(1), v.maxLength(200)),
  body: v.pipe(v.string(), v.minLength(1)),
})

export const PatientMedicationsListResultSchema = v.object({
  medications: v.array(PatientMedicationSchema),
  warning: v.optional(v.string()),
})

export type PatientMedication = v.InferOutput<typeof PatientMedicationSchema>
export type CreatePatientVitalInput = v.InferOutput<typeof CreatePatientVitalInputSchema>
export type MarkMedicationAdministeredInput = v.InferOutput<typeof MarkMedicationAdministeredInputSchema>
export type CreatePatientClinicalNoteInput = v.InferOutput<typeof CreatePatientClinicalNoteInputSchema>
export type CreatePatientDiagnosisInput = v.InferOutput<typeof CreatePatientDiagnosisInputSchema>
export type CreatePatientMedicationInput = v.InferOutput<typeof CreatePatientMedicationInputSchema>
export type UpdatePatientDiagnosisInput = v.InferOutput<typeof UpdatePatientDiagnosisInputSchema>
export type UpdatePatientClinicalNoteInput = v.InferOutput<typeof UpdatePatientClinicalNoteInputSchema>
export type PatientMedicationsListResult = v.InferOutput<typeof PatientMedicationsListResultSchema>

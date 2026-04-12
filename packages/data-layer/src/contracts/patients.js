import * as v from 'valibot';
import { TablePaginationInputSchema, TableSortDirectionSchema, } from './table.js';
import { DocumentSchema } from './documents.js';
const UuidSchema = v.pipe(v.string(), v.uuid());
const OptionalTextSchema = v.optional(v.pipe(v.string(), v.minLength(1)));
const OptionalSearchSchema = v.optional(v.pipe(v.string(), v.minLength(1)));
const OptionalNullableTextSchema = v.optional(v.nullable(v.string()));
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
});
// Mobile patient appointment summary (nested in patient detail)
export const PatientAppointmentSummarySchema = v.object({
    id: v.string(),
    scheduled_at: v.string(),
    status: v.string(),
    reason: OptionalNullableTextSchema,
    notes: OptionalNullableTextSchema,
});
// Mobile patient task summary (nested in patient detail)
export const PatientTaskSummarySchema = v.object({
    id: v.string(),
    title: v.string(),
    status: v.string(),
    priority: v.string(),
    due_at: OptionalNullableTextSchema,
});
// Mobile current bed (nested in patient detail)
export const PatientCurrentBedSchema = v.optional(v.nullable(v.object({
    id: v.string(),
    bed_number: v.string(),
    ward_id: v.string(),
    status: v.string(),
})));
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
]);
export const PatientListInputSchema = v.intersect([
    TablePaginationInputSchema,
    v.object({
        search: OptionalSearchSchema,
        sortBy: v.optional(v.picklist(['name', 'email', 'createdAt'])),
        sortDirection: v.optional(TableSortDirectionSchema),
    }),
]);
export const PatientByIdInputSchema = v.object({
    id: UuidSchema,
});
const OptionalNumberSchema = v.optional(v.nullable(v.number()));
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
});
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
});
export const PatientDiagnosisSchema = v.object({
    id: UuidSchema,
    recordedAt: v.string(),
    code: OptionalNullableTextSchema,
    system: OptionalNullableTextSchema,
    label: v.string(),
    status: v.string(),
    notes: OptionalNullableTextSchema,
});
export const PatientImagingStudySchema = v.object({
    id: UuidSchema,
    performedAt: v.string(),
    modality: v.string(),
    title: v.string(),
    status: v.string(),
    reportSummary: OptionalNullableTextSchema,
    documentId: v.optional(v.nullable(UuidSchema)),
});
export const PatientClinicalNoteSchema = v.object({
    id: UuidSchema,
    recordedAt: v.string(),
    authorName: OptionalNullableTextSchema,
    noteType: v.string(),
    title: v.string(),
    body: v.string(),
});
export const PatientAbdmStatusSchema = v.object({
    linked: v.boolean(),
    abhaNumber: OptionalNullableTextSchema,
    abhaAddress: OptionalNullableTextSchema,
    kycStatus: OptionalNullableTextSchema,
    consentStatus: OptionalNullableTextSchema,
});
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
});
export const parsePatient = v.parser(PatientSchema);
export const parsePatientListInput = v.parser(PatientListInputSchema);
export const safeParsePatient = (input) => v.safeParse(PatientSchema, input);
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
});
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
});

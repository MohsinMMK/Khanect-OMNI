import { initTRPC } from '@trpc/server'
import { z } from 'zod'

// tRPC routes MUST proxy to Go REST endpoints for server-side validation

import {
  mobileAlertsListInputSchema,
  mobilePatientCreateInputSchema,
  mobilePatientGetInputSchema,
  mobilePatientClinicalSummaryInputSchema,
  mobilePatientBillingSummaryInputSchema,
  mobilePatientsListInputSchema,
  mobilePushRegisterInputSchema,
  mobilePushUnregisterInputSchema,
  mobileScanLookupInputSchema,
  mobileTaskGetInputSchema,
  mobileTasksListInputSchema,
  mobileTaskUpdateInputSchema,
  mobileWardsListInputSchema,
  scheduleEventCreateInputSchema,
  scheduleEventsListInputSchema,
  scheduleEventSetStatusInputSchema,
  scheduleEventUpdateInputSchema,
  complianceSummaryInputSchema,
  patientComplianceSummarySchema,
  mobileRecordVitalInputSchema,
  mobileVitalResponseSchema,
  mobileAddClinicalNoteInputSchema,
  mobileUpdateClinicalNoteInputSchema,
  mobileClinicalNoteResponseSchema,
  mobileListDiagnosesInputSchema,
  mobileListDiagnosesResponseSchema,
  mobileListMedicationsInputSchema,
  mobileListMedicationsResponseSchema,
  mobileMarkMedicationAdministeredInputSchema,
  mobileMarkMedicationAdministeredResponseSchema,
} from './schemas.js'
import {
  shiftListResponseSchema,
  createShiftInputSchema,
  clockInResponseSchema,
  clockOutResponseSchema,
} from './schemas/shift.js'

// Mobile bundlers import this contract for type inference; tRPC's server-env
// check would fail inside Metro's resolver context.
const t = initTRPC.create({ allowOutsideOfServer: true })
const router = t.router
const procedure = t.procedure

const appointmentStatusSchema = z.enum([
  'scheduled',
  'confirmed',
  'completed',
  'cancelled',
  'no_show',
])

const taskStatusSchema = z.enum(['pending', 'in_progress', 'completed', 'cancelled'])
const taskPrioritySchema = z.enum(['low', 'medium', 'high', 'urgent'])
const nullableStringSchema = z.string().nullable().optional()

export const mobileTaskSchema = z.object({
  id: z.string(),
  tenant_id: z.string(),
  assigned_to: z.string(),
  created_by: z.string(),
  title: z.string(),
  description: nullableStringSchema,
  priority: taskPrioritySchema,
  status: taskStatusSchema,
  due_at: nullableStringSchema,
  completed_at: nullableStringSchema,
  completed_by: z.string().uuid().nullable().optional(),
  claimed_by: z.string().uuid().nullable().optional(),
  claimed_at: z.string().nullable().optional(),
  lock_version: z.number().int().min(1).optional(),
  created_at: z.string(),
  updated_at: z.string(),
})

export const mobileTaskListResponseSchema = z.object({
  data: z.array(mobileTaskSchema),
  total: z.number().int().nonnegative(),
  offset: z.number().int().nonnegative(),
  limit: z.number().int().positive(),
})

export const mobileTaskResponseSchema = z.object({
  data: mobileTaskSchema,
})

const mobilePatientSummarySchema = z.object({
  id: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  date_of_birth: nullableStringSchema,
  phone: nullableStringSchema,
  blood_group: nullableStringSchema,
  allergies: nullableStringSchema,
  created_at: z.string(),
})

const mobilePatientListResponseSchema = z.object({
  data: z.array(mobilePatientSummarySchema),
  total: z.number().int().nonnegative(),
  offset: z.number().int().nonnegative(),
  limit: z.number().int().positive(),
})

const mobilePatientAppointmentSchema = z.object({
  id: z.string(),
  scheduled_at: z.string(),
  status: z.string(),
  reason: nullableStringSchema,
  notes: nullableStringSchema,
})

const mobilePatientTaskSummarySchema = z.object({
  id: z.string(),
  title: z.string(),
  status: z.string(),
  priority: z.string(),
  due_at: nullableStringSchema,
})

const mobileCurrentBedSchema = z
  .object({
    id: z.string(),
    bed_number: z.string(),
    ward_id: z.string(),
    status: z.string(),
  })
  .nullable()
  .optional()

const mobilePatientDetailSchema = z.object({
  id: z.string(),
  tenant_id: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  date_of_birth: nullableStringSchema,
  phone: nullableStringSchema,
  email: nullableStringSchema,
  address: nullableStringSchema,
  emergency_contact_name: nullableStringSchema,
  emergency_contact_phone: nullableStringSchema,
  blood_group: nullableStringSchema,
  allergies: nullableStringSchema,
  created_at: z.string(),
  updated_at: z.string(),
  appointments: z.array(mobilePatientAppointmentSchema),
  tasks: z.array(mobilePatientTaskSummarySchema),
  currentBed: mobileCurrentBedSchema,
})

const mobilePatientDetailResponseSchema = z.object({
  data: mobilePatientDetailSchema,
})

const mobilePatientClinicalVisitSchema = z.object({
  id: z.string(),
  scheduled_at: z.string(),
  status: z.string(),
  reason: nullableStringSchema,
})

const mobilePatientClinicalDocumentSchema = z.object({
  id: z.string(),
  title: z.string(),
  mime_type: nullableStringSchema,
  created_at: z.string(),
})

const mobilePatientClinicalSummarySchema = z.object({
  patient_id: z.string(),
  display_name: z.string(),
  summary: z.string(),
  disclaimer: z.string(),
  blood_group: nullableStringSchema,
  allergies: nullableStringSchema,
  last_visit_at: nullableStringSchema,
  recent_visits: z.array(mobilePatientClinicalVisitSchema),
  recent_documents: z.array(mobilePatientClinicalDocumentSchema),
  updated_at: nullableStringSchema,
})

const mobilePatientClinicalSummaryResponseSchema = z.object({
  data: mobilePatientClinicalSummarySchema,
})

const mobilePatientComplianceSummaryResponseSchema = z.object({
  data: patientComplianceSummarySchema,
})

// Billing schemas (defined here, exported from schemas.ts)
const mobileBillingInvoiceSchema = z.object({
  id: z.string(),
  invoice_number: z.string(),
  invoice_date: z.string(),
  due_date: z.string(),
  total_amount: z.number(),
  amount_paid: z.number(),
  balance_due: z.number(),
  status: z.enum(['draft', 'sent', 'partial', 'paid', 'overdue', 'cancelled', 'refunded']),
  currency: z.string(),
})

const mobileBillingPaymentSchema = z.object({
  id: z.string(),
  amount: z.number(),
  method: z.enum(['cash', 'card', 'upi', 'bank_transfer', 'insurance', 'wallet', 'other']),
  payment_date: z.string(),
  status: z.enum(['pending', 'completed', 'failed', 'refunded']),
})

const mobileBillingSummarySchema = z.object({
  patient_id: z.string(),
  display_name: z.string(),
  current_balance: z.number(),
  total_invoiced: z.number(),
  total_paid: z.number(),
  invoices: z.array(mobileBillingInvoiceSchema),
  payments: z.array(mobileBillingPaymentSchema),
  summary: z.string(),
  disclaimer: z.string(),
})

const mobilePatientBillingSummaryResponseSchema = z.object({
  data: mobileBillingSummarySchema,
})

const mobilePatientCreateResponseSchema = z.object({
  data: z.object({
    id: z.string(),
    first_name: z.string(),
    last_name: z.string(),
    date_of_birth: nullableStringSchema,
    gender: z.string(),
    phone: z.string(),
    email: nullableStringSchema,
    address: nullableStringSchema,
    emergency_contact_name: nullableStringSchema,
    emergency_contact_phone: nullableStringSchema,
    blood_group: nullableStringSchema,
    allergies: z.union([z.string(), z.array(z.string())]).nullable().optional(),
    created_at: z.string(),
    updated_at: z.string(),
  }),
})

const mobileWardBedSchema = z.object({
  id: z.string(),
  bed_number: z.string(),
  status: z.string(),
  ward_id: z.string(),
  patient_id: nullableStringSchema,
  updated_at: z.string().optional(),
})

const mobileWardSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  beds: z.array(mobileWardBedSchema),
  occupied: z.number().int().nonnegative(),
  available: z.number().int().nonnegative(),
})

const mobileWardsListResponseSchema = z.object({
  data: z.array(mobileWardSummarySchema),
  totalBeds: z.number().int().nonnegative(),
  occupiedBeds: z.number().int().nonnegative(),
  availableBeds: z.number().int().nonnegative(),
})

const mobileAlertSchema = z.object({
  id: z.string(),
  type: z.string(),
  severity: z.string(),
  title: z.string(),
  description: z.string(),
  createdAt: z.string(),
  entityId: z.string(),
  entityType: z.string(),
})

const mobileAlertsListResponseSchema = z.object({
  data: z.array(mobileAlertSchema),
  total: z.number().int().nonnegative(),
})

const mobileScannedPatientSchema = z.object({
  id: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  date_of_birth: nullableStringSchema,
  blood_group: nullableStringSchema,
  allergies: nullableStringSchema,
  phone: nullableStringSchema,
})

const mobileScanLookupResponseSchema = z.object({
  data: z.object({
    patient: mobileScannedPatientSchema,
    currentBed: z
      .object({
        id: z.string(),
        bed_number: z.string(),
        ward_id: z.string(),
      })
      .nullable()
      .optional(),
  }),
})

const mobileScheduleTimelineEventSchema = z.object({
  id: z.string(),
  kind: z.enum(['appointment', 'task']),
  tenant_id: z.string(),
  starts_at: z.string(),
  ends_at: z.string(),
  status: z.string(),
  title: z.string(),
  notes: nullableStringSchema,
  patient_id: nullableStringSchema,
  provider_id: nullableStringSchema,
  assignee_id: nullableStringSchema,
})

const mobileScheduleEventsListResponseSchema = z.object({
  data: z.array(mobileScheduleTimelineEventSchema),
  total: z.number().int().nonnegative(),
  from: z.string(),
  to: z.string(),
  limit: z.number().int().positive(),
  offset: z.number().int().nonnegative(),
})

const mobileScheduleEventSchema = z.object({
  id: z.string(),
  tenant_id: z.string(),
  patient_id: z.string(),
  provider_id: z.string(),
  scheduled_at: z.string(),
  duration_minutes: z.number().int().positive(),
  status: appointmentStatusSchema,
  notes: nullableStringSchema,
  reason: nullableStringSchema,
  created_at: z.string(),
  updated_at: z.string(),
  ends_at: z.string(),
})

const mobileScheduleEventResponseSchema = z.object({
  data: mobileScheduleEventSchema,
})

const mobilePushMutationResponseSchema = z.object({
  success: z.boolean(),
})

function createTypeOnlyResolver<TOutput>() {
  return async (): Promise<TOutput> => {
    throw new Error('The mobile tRPC contract router is type-only and must not execute at runtime.')
  }
}

export const mobileAppRouter = router({
  mobile: router({
    tasks: router({
      list: procedure
        .input(mobileTasksListInputSchema)
        .output(mobileTaskListResponseSchema)
        .query(createTypeOnlyResolver<z.infer<typeof mobileTaskListResponseSchema>>()),
      get: procedure
        .input(mobileTaskGetInputSchema)
        .output(mobileTaskResponseSchema)
        .query(createTypeOnlyResolver<z.infer<typeof mobileTaskResponseSchema>>()),
      update: procedure
        .input(mobileTaskUpdateInputSchema)
        .output(mobileTaskResponseSchema)
        .mutation(createTypeOnlyResolver<z.infer<typeof mobileTaskResponseSchema>>()),
    }),
    patients: router({
      list: procedure
        .input(mobilePatientsListInputSchema)
        .output(mobilePatientListResponseSchema)
        .query(createTypeOnlyResolver<z.infer<typeof mobilePatientListResponseSchema>>()),
      get: procedure
        .input(mobilePatientGetInputSchema)
        .output(mobilePatientDetailResponseSchema)
        .query(createTypeOnlyResolver<z.infer<typeof mobilePatientDetailResponseSchema>>()),
      clinicalSummary: procedure
        .input(mobilePatientClinicalSummaryInputSchema)
        .output(mobilePatientClinicalSummaryResponseSchema)
        .query(createTypeOnlyResolver<z.infer<typeof mobilePatientClinicalSummaryResponseSchema>>()),
      billingSummary: procedure
        .input(mobilePatientBillingSummaryInputSchema)
        .output(mobilePatientBillingSummaryResponseSchema)
        .query(createTypeOnlyResolver<z.infer<typeof mobilePatientBillingSummaryResponseSchema>>()),
      create: procedure
        .input(mobilePatientCreateInputSchema)
        .output(mobilePatientCreateResponseSchema)
        .mutation(createTypeOnlyResolver<z.infer<typeof mobilePatientCreateResponseSchema>>()),
      recordVital: procedure
        .input(mobileRecordVitalInputSchema)
        .output(mobileVitalResponseSchema)
        .mutation(createTypeOnlyResolver<z.infer<typeof mobileVitalResponseSchema>>()),
      addClinicalNote: procedure
        .input(mobileAddClinicalNoteInputSchema)
        .output(mobileClinicalNoteResponseSchema)
        .mutation(createTypeOnlyResolver<z.infer<typeof mobileClinicalNoteResponseSchema>>()),
      updateClinicalNote: procedure
        .input(mobileUpdateClinicalNoteInputSchema)
        .output(mobileClinicalNoteResponseSchema)
        .mutation(createTypeOnlyResolver<z.infer<typeof mobileClinicalNoteResponseSchema>>()),
      listDiagnoses: procedure
        .input(mobileListDiagnosesInputSchema)
        .output(mobileListDiagnosesResponseSchema)
        .query(createTypeOnlyResolver<z.infer<typeof mobileListDiagnosesResponseSchema>>()),
      listMedications: procedure
        .input(mobileListMedicationsInputSchema)
        .output(mobileListMedicationsResponseSchema)
        .query(createTypeOnlyResolver<z.infer<typeof mobileListMedicationsResponseSchema>>()),
      markMedicationAdministered: procedure
        .input(mobileMarkMedicationAdministeredInputSchema)
        .output(mobileMarkMedicationAdministeredResponseSchema)
        .mutation(createTypeOnlyResolver<z.infer<typeof mobileMarkMedicationAdministeredResponseSchema>>()),
    }),
    wards: router({
      list: procedure
        .input(mobileWardsListInputSchema)
        .output(mobileWardsListResponseSchema)
        .query(createTypeOnlyResolver<z.infer<typeof mobileWardsListResponseSchema>>()),
    }),
    alerts: router({
      list: procedure
        .input(mobileAlertsListInputSchema)
        .output(mobileAlertsListResponseSchema)
        .query(createTypeOnlyResolver<z.infer<typeof mobileAlertsListResponseSchema>>()),
    }),
    scan: router({
      lookup: procedure
        .input(mobileScanLookupInputSchema)
        .output(mobileScanLookupResponseSchema)
        .mutation(createTypeOnlyResolver<z.infer<typeof mobileScanLookupResponseSchema>>()),
    }),
    compliance: router({
      summary: procedure
        .input(complianceSummaryInputSchema)
        .output(mobilePatientComplianceSummaryResponseSchema)
        .query(createTypeOnlyResolver<z.infer<typeof mobilePatientComplianceSummaryResponseSchema>>()),
    }),
    schedule: router({
      events: router({
        list: procedure
          .input(scheduleEventsListInputSchema)
          .output(mobileScheduleEventsListResponseSchema)
          .query(createTypeOnlyResolver<z.infer<typeof mobileScheduleEventsListResponseSchema>>()),
        create: procedure
          .input(scheduleEventCreateInputSchema)
          .output(mobileScheduleEventResponseSchema)
          .mutation(createTypeOnlyResolver<z.infer<typeof mobileScheduleEventResponseSchema>>()),
        update: procedure
          .input(scheduleEventUpdateInputSchema)
          .output(mobileScheduleEventResponseSchema)
          .mutation(createTypeOnlyResolver<z.infer<typeof mobileScheduleEventResponseSchema>>()),
        setStatus: procedure
          .input(scheduleEventSetStatusInputSchema)
          .output(mobileScheduleEventResponseSchema)
          .mutation(createTypeOnlyResolver<z.infer<typeof mobileScheduleEventResponseSchema>>()),
      }),
    }),
    shifts: router({
      list: procedure
        .input(z.object({ from: z.string().datetime().optional(), to: z.string().datetime().optional() }))
        .output(shiftListResponseSchema)
        .query(createTypeOnlyResolver<z.infer<typeof shiftListResponseSchema>>()),
      create: procedure
        .input(createShiftInputSchema)
        .output(shiftListResponseSchema)
        .mutation(createTypeOnlyResolver<z.infer<typeof shiftListResponseSchema>>()),
      clockIn: procedure
        .input(z.object({ id: z.string().uuid() }))
        .output(clockInResponseSchema)
        .mutation(createTypeOnlyResolver<z.infer<typeof clockInResponseSchema>>()),
      clockOut: procedure
        .input(z.object({ id: z.string().uuid() }))
        .output(clockOutResponseSchema)
        .mutation(createTypeOnlyResolver<z.infer<typeof clockOutResponseSchema>>()),
    }),
    push: router({
      register: procedure
        .input(mobilePushRegisterInputSchema)
        .output(mobilePushMutationResponseSchema)
        .mutation(createTypeOnlyResolver<z.infer<typeof mobilePushMutationResponseSchema>>()),
      unregister: procedure
        .input(mobilePushUnregisterInputSchema)
        .output(mobilePushMutationResponseSchema)
        .mutation(createTypeOnlyResolver<z.infer<typeof mobilePushMutationResponseSchema>>()),
    }),
  }),
})

export type MobileAppRouter = typeof mobileAppRouter
export type MobileTask = z.infer<typeof mobileTaskSchema>
export type MobileTaskListResponse = z.infer<typeof mobileTaskListResponseSchema>
export type MobileTaskResponse = z.infer<typeof mobileTaskResponseSchema>
export type MobilePatientSummary = z.infer<typeof mobilePatientSummarySchema>
export type MobilePatientListResponse = z.infer<typeof mobilePatientListResponseSchema>
export type MobilePatientDetail = z.infer<typeof mobilePatientDetailSchema>
export type MobilePatientDetailResponse = z.infer<typeof mobilePatientDetailResponseSchema>
export type MobilePatientClinicalSummary = z.infer<typeof mobilePatientClinicalSummarySchema>
export type MobilePatientClinicalSummaryResponse = z.infer<typeof mobilePatientClinicalSummaryResponseSchema>
export type MobileWardSummary = z.infer<typeof mobileWardSummarySchema>
export type MobileWardsListResponse = z.infer<typeof mobileWardsListResponseSchema>
export type MobileAlert = z.infer<typeof mobileAlertSchema>
export type MobileAlertsListResponse = z.infer<typeof mobileAlertsListResponseSchema>
export type MobileScanResult = z.infer<typeof mobileScanLookupResponseSchema>['data']
export type MobileScheduleTimelineEvent = z.infer<typeof mobileScheduleTimelineEventSchema>
export type MobileScheduleEventsListResponse = z.infer<typeof mobileScheduleEventsListResponseSchema>
export type MobileScheduleEvent = z.infer<typeof mobileScheduleEventSchema>
export type MobileScheduleEventResponse = z.infer<typeof mobileScheduleEventResponseSchema>
export type MobilePatientComplianceSummaryResponse = z.infer<typeof mobilePatientComplianceSummaryResponseSchema>
export type MobilePatientComplianceSummaryInput = z.infer<typeof complianceSummaryInputSchema>
export type MobilePatientBillingSummaryResponse = z.infer<typeof mobilePatientBillingSummaryResponseSchema>
// Response types moved to schemas.ts to avoid duplicate exports:
// MobileVitalResponse, MobileClinicalNoteResponse, MobileListDiagnosesResponse,
// MobileListMedicationsResponse, MobileMarkMedicationAdministeredResponse

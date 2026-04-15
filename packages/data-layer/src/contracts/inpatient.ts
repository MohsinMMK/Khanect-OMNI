import * as v from 'valibot'

export const AdmitPatientInputSchema = v.object({
  patientId: v.pipe(v.string(), v.uuid()),
  wardId: v.pipe(v.string(), v.minLength(1)),
  bedId: v.pipe(v.string(), v.minLength(1)),
  admissionDiagnosis: v.pipe(v.string(), v.minLength(1)),
  expectedStayDays: v.pipe(v.number(), v.integer(), v.minValue(1)),
})

export const DischargePatientInputSchema = v.object({
  patientId: v.pipe(v.string(), v.uuid()),
  dischargeSummary: v.pipe(v.string(), v.minLength(1)),
})

export const UpdateBedStatusInputSchema = v.object({
  bedId: v.pipe(v.string(), v.minLength(1)),
  status: v.picklist(['available', 'occupied', 'cleaning', 'maintenance']),
})

export const AdmitPatientResultSchema = v.object({
  success: v.boolean(),
  bedId: v.string(),
})

export const DischargePatientResultSchema = v.object({
  success: v.boolean(),
  patientId: v.string(),
})

export type AdmitPatientInput = v.InferOutput<typeof AdmitPatientInputSchema>
export type DischargePatientInput = v.InferOutput<typeof DischargePatientInputSchema>
export type UpdateBedStatusInput = v.InferOutput<typeof UpdateBedStatusInputSchema>
export type AdmitPatientResult = v.InferOutput<typeof AdmitPatientResultSchema>
export type DischargePatientResult = v.InferOutput<typeof DischargePatientResultSchema>

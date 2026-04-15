import * as v from 'valibot'

export const AdmitPatientInputSchema = v.object({
  patientId: v.string(),
  wardId: v.string(),
  bedId: v.string(),
  admissionDiagnosis: v.string(),
  expectedStayDays: v.pipe(v.number(), v.integer(), v.minValue(1)),
})

export const DischargePatientInputSchema = v.object({
  bedId: v.string(),
  summary: v.string(),
})

export const UpdateBedStatusInputSchema = v.object({
  bedId: v.string(),
  status: v.union([
    v.literal('available'),
    v.literal('occupied'),
    v.literal('cleaning'),
    v.literal('maintenance'),
  ]),
})

export const AdmitPatientResultSchema = v.object({
  success: v.boolean(),
  bedId: v.string(),
})

export const DischargePatientResultSchema = v.object({
  success: v.boolean(),
  bedId: v.string(),
})

export type AdmitPatientInput = v.InferOutput<typeof AdmitPatientInputSchema>
export type DischargePatientInput = v.InferOutput<typeof DischargePatientInputSchema>
export type UpdateBedStatusInput = v.InferOutput<typeof UpdateBedStatusInputSchema>
export type AdmitPatientResult = v.InferOutput<typeof AdmitPatientResultSchema>
export type DischargePatientResult = v.InferOutput<typeof DischargePatientResultSchema>

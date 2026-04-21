import * as v from 'valibot'

// Enums
export const ReferralPrioritySchema = v.picklist(['routine', 'urgent', 'emergency'])
export const ReferralStatusSchema = v.picklist(['pending', 'accepted', 'rejected', 'completed', 'cancelled'])

// Base referral
export const ReferralSchema = v.object({
  id: v.string(),
  patient_id: v.string(),
  from_hospital_id: v.string(),
  to_hospital_id: v.string(),
  referring_provider_id: v.optional(v.string()),
  receiving_provider_id: v.optional(v.string()),
  reason: v.string(),
  priority: ReferralPrioritySchema,
  clinical_notes: v.optional(v.string()),
  medical_summary: v.optional(v.record(v.string(), v.union([v.string(), v.number(), v.boolean(), v.null()]))),
  status: ReferralStatusSchema,
  rejection_reason: v.optional(v.string()),
  scheduled_appointment_id: v.optional(v.string()),
  created_at: v.string(),
  updated_at: v.string(),
})

export type Referral = v.InferOutput<typeof ReferralSchema>

// Referral detail with names
export const ReferralDetailSchema = v.object({
  ...ReferralSchema.entries,
  patient_name: v.string(),
  from_hospital_name: v.string(),
  to_hospital_name: v.string(),
  referring_provider_name: v.optional(v.string()),
  receiving_provider_name: v.optional(v.string()),
})

export type ReferralDetail = v.InferOutput<typeof ReferralDetailSchema>

// Create input
export const CreateReferralInputSchema = v.object({
  patient_id: v.string(),
  to_hospital_id: v.string(),
  receiving_provider_id: v.optional(v.string()),
  reason: v.string(),
  priority: ReferralPrioritySchema,
  clinical_notes: v.optional(v.string()),
  medical_summary: v.optional(v.record(v.string(), v.union([v.string(), v.number(), v.boolean(), v.null()]))),
})

export type CreateReferralInput = v.InferOutput<typeof CreateReferralInputSchema>

// Update status input
export const UpdateReferralStatusInputSchema = v.object({
  status: ReferralStatusSchema,
  rejection_reason: v.optional(v.string()),
})

export type UpdateReferralStatusInput = v.InferOutput<typeof UpdateReferralStatusInputSchema>

// List response
export const ReferralListResponseSchema = v.object({
  referrals: v.array(ReferralDetailSchema),
  count: v.number(),
})

export type ReferralListResponse = v.InferOutput<typeof ReferralListResponseSchema>

// Network hospital
export const NetworkHospitalSchema = v.object({
  id: v.string(),
  name: v.string(),
  city: v.string(),
  status: v.string(),
  bed_count: v.number(),
})

export type NetworkHospital = v.InferOutput<typeof NetworkHospitalSchema>

export const NetworkHospitalListResponseSchema = v.object({
  hospitals: v.array(NetworkHospitalSchema),
})

export type NetworkHospitalListResponse = v.InferOutput<typeof NetworkHospitalListResponseSchema>

import * as v from 'valibot'

const UuidSchema = v.pipe(v.string(), v.uuid())

export const ClaimStatusSchema = v.picklist([
  'draft',
  'submitted',
  'pending',
  'under_review',
  'approved',
  'rejected',
  'paid',
  'resubmitted',
  'closed',
])
export type ClaimStatus = v.InferOutput<typeof ClaimStatusSchema>

export const InsuranceClaimSchema = v.object({
  id: UuidSchema,
  tenant_id: UuidSchema,
  claim_number: v.string(),
  patient_id: UuidSchema,
  insurance_policy_id: v.string(),
  insurance_provider: v.optional(v.string()),
  claim_amount: v.number(), // paisa
  approved_amount: v.number(), // paisa
  status: ClaimStatusSchema,
  submission_date: v.string(),
  approval_date: v.optional(v.string()),
  rejection_reason: v.optional(v.string()),
  resubmission_count: v.number(),
  notes: v.optional(v.string()),
  invoice_ids: v.optional(v.array(v.string())),
  created_at: v.string(),
  updated_at: v.string(),
  created_by: UuidSchema,
  updated_by: UuidSchema,
})
export type InsuranceClaim = v.InferOutput<typeof InsuranceClaimSchema>

export const CreateInsuranceClaimInputSchema = v.object({
  patient_id: v.string(),
  insurance_policy_id: v.string(),
  invoice_ids: v.array(v.string()),
  claim_amount: v.number(), // rupees (backend converts to paisa)
  notes: v.optional(v.string()),
})
export type CreateInsuranceClaimInput = v.InferOutput<typeof CreateInsuranceClaimInputSchema>
export const parseCreateInsuranceClaimInput = v.parser(CreateInsuranceClaimInputSchema)

export const UpdateInsuranceClaimInputSchema = v.object({
  claim_amount: v.optional(v.number()), // rupees
  notes: v.optional(v.string()),
})
export type UpdateInsuranceClaimInput = v.InferOutput<typeof UpdateInsuranceClaimInputSchema>
export const parseUpdateInsuranceClaimInput = v.parser(UpdateInsuranceClaimInputSchema)

export const UpdateClaimStatusInputSchema = v.object({
  status: ClaimStatusSchema,
  approved_amount: v.optional(v.number()), // rupees
  rejection_reason: v.optional(v.string()),
  notes: v.optional(v.string()),
})
export type UpdateClaimStatusInput = v.InferOutput<typeof UpdateClaimStatusInputSchema>
export const parseUpdateClaimStatusInput = v.parser(UpdateClaimStatusInputSchema)

export const ClaimListCriteriaSchema = v.object({
  patient_id: v.optional(v.string()),
  insurance_provider_id: v.optional(v.string()),
  status: v.optional(v.array(ClaimStatusSchema)),
  claim_number: v.optional(v.string()),
  page: v.optional(v.number(), 1),
  limit: v.optional(v.number(), 20),
})
export type ClaimListCriteria = v.InferOutput<typeof ClaimListCriteriaSchema>
export const parseClaimListCriteria = v.parser(ClaimListCriteriaSchema)

export const ClaimListResponseSchema = v.object({
  data: v.array(InsuranceClaimSchema),
  total: v.number(),
  page: v.number(),
  limit: v.number(),
  total_pages: v.number(),
})
export type ClaimListResponse = v.InferOutput<typeof ClaimListResponseSchema>

export const ClaimDocumentSchema = v.object({
  id: v.string(),
  claim_id: v.string(),
  document_type: v.string(),
  file_name: v.string(),
  file_url: v.string(),
  description: v.optional(v.string()),
  uploaded_at: v.string(),
})
export type ClaimDocument = v.InferOutput<typeof ClaimDocumentSchema>

export const UploadClaimDocumentInputSchema = v.object({
  file_name: v.string(),
  document_type: v.string(),
  content_type: v.optional(v.string()),
  data: v.string(), // base64-encoded bytes
  description: v.optional(v.string()),
})
export type UploadClaimDocumentInput = v.InferOutput<typeof UploadClaimDocumentInputSchema>
export const parseUploadClaimDocumentInput = v.parser(UploadClaimDocumentInputSchema)

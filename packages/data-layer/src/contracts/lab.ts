import * as v from 'valibot'

const UuidSchema = v.pipe(v.string(), v.uuid())

export const LabResultSchema = v.object({
  id: UuidSchema,
  fulfillment_item_id: UuidSchema,
  patient_id: UuidSchema,
  test_name: v.string(),
  test_code: v.optional(v.string()),
  value: v.optional(v.string()),
  unit: v.optional(v.string()),
  reference_range: v.optional(v.string()),
  flag: v.optional(v.picklist(['normal', 'low', 'high', 'critical'])),
  entered_by: v.optional(UuidSchema),
  entered_at: v.optional(v.string()),
  approved_by: v.optional(UuidSchema),
  approved_at: v.optional(v.string()),
  notes: v.optional(v.string()),
  created_at: v.string(),
  updated_at: v.string(),
})
export type LabResult = v.InferOutput<typeof LabResultSchema>

export const LabPanelTestSchema = v.object({
  id: UuidSchema,
  panel_id: UuidSchema,
  tenant_id: UuidSchema,
  test_name: v.string(),
  test_code: v.optional(v.string()),
  unit: v.optional(v.string()),
  reference_range: v.optional(v.string()),
  sort_order: v.number(),
})
export type LabPanelTest = v.InferOutput<typeof LabPanelTestSchema>

export const LabPanelSchema = v.object({
  id: UuidSchema,
  tenant_id: UuidSchema,
  name: v.string(),
  description: v.optional(v.string()),
  tests: v.array(LabPanelTestSchema),
  created_at: v.string(),
})
export type LabPanel = v.InferOutput<typeof LabPanelSchema>

export const CreateLabOrderInputSchema = v.object({
  patientId: UuidSchema,
  patientName: v.string(),
  panelId: v.optional(UuidSchema),
  panelName: v.string(),
  priority: v.picklist(['routine', 'urgent', 'stat']),
  notes: v.optional(v.string()),
  wardId: v.optional(UuidSchema),
  wardName: v.optional(v.string()),
  bedName: v.optional(v.string()),
})
export type CreateLabOrderInput = v.InferOutput<typeof CreateLabOrderInputSchema>
export const parseCreateLabOrderInput = v.parser(CreateLabOrderInputSchema)

export const EnterLabResultInputSchema = v.object({
  resultId: UuidSchema,
  value: v.string(),
  unit: v.string(),
  referenceRange: v.string(),
  flag: v.picklist(['normal', 'low', 'high', 'critical']),
  notes: v.optional(v.string()),
})
export type EnterLabResultInput = v.InferOutput<typeof EnterLabResultInputSchema>
export const parseEnterLabResultInput = v.parser(EnterLabResultInputSchema)

export const ApproveLabResultsInputSchema = v.object({
  fulfillmentItemId: UuidSchema,
})
export type ApproveLabResultsInput = v.InferOutput<typeof ApproveLabResultsInputSchema>
export const parseApproveLabResultsInput = v.parser(ApproveLabResultsInputSchema)

export const PatientLabResultsInputSchema = v.object({
  patientId: UuidSchema,
})
export type PatientLabResultsInput = v.InferOutput<typeof PatientLabResultsInputSchema>
export const parsePatientLabResultsInput = v.parser(PatientLabResultsInputSchema)

export const LabResultsByOrderSchema = v.object({
  fulfillment_item_id: UuidSchema,
  panel_name: v.string(),
  status: v.picklist(['pending', 'in_progress', 'completed', 'cancelled']),
  created_at: v.string(),
  results: v.array(LabResultSchema),
})
export type LabResultsByOrder = v.InferOutput<typeof LabResultsByOrderSchema>

export const PatientLabResultsResponseSchema = v.object({
  orders: v.array(LabResultsByOrderSchema),
})
export type PatientLabResultsResponse = v.InferOutput<typeof PatientLabResultsResponseSchema>

export const LabPanelListResponseSchema = v.object({
  panels: v.array(LabPanelSchema),
})
export type LabPanelListResponse = v.InferOutput<typeof LabPanelListResponseSchema>

export const LabOrderResultsInputSchema = v.object({
  fulfillmentItemId: UuidSchema,
})
export type LabOrderResultsInput = v.InferOutput<typeof LabOrderResultsInputSchema>
export const parseLabOrderResultsInput = v.parser(LabOrderResultsInputSchema)

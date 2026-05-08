import * as v from 'valibot'

export const ShiftStatusSchema = v.picklist(['scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled'] as const)
export const ShiftTypeSchema = v.picklist(['day', 'night', 'on_call'] as const)

export const ShiftSchema = v.object({
  id: v.string(),
  tenant_id: v.string(),
  staff_id: v.string(),
  department_id: v.optional(v.nullable(v.string())),
  shift_type: ShiftTypeSchema,
  starts_at: v.string(),
  ends_at: v.string(),
  status: ShiftStatusSchema,
  created_by: v.optional(v.nullable(v.string())),
  created_at: v.string(),
  updated_at: v.string(),
})

export type Shift = v.InferOutput<typeof ShiftSchema>

export const ShiftListResponseSchema = v.object({
  data: v.array(ShiftSchema),
})

export type ShiftListResponse = v.InferOutput<typeof ShiftListResponseSchema>

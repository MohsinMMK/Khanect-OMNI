import { z } from 'zod'

export const shiftStatusSchema = z.enum(['scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled'])
export const shiftTypeSchema = z.enum(['day', 'night', 'on_call'])

export const shiftSchema = z.object({
  id: z.string().uuid(),
  tenant_id: z.string().uuid(),
  staff_id: z.string().uuid(),
  department_id: z.string().uuid().nullable().optional(),
  shift_type: shiftTypeSchema,
  starts_at: z.string().datetime(),
  ends_at: z.string().datetime(),
  status: shiftStatusSchema,
  created_by: z.string().uuid().nullable().optional(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
})

export const shiftListResponseSchema = z.object({
  data: z.array(shiftSchema),
})

export const createShiftInputSchema = z.object({
  staff_id: z.string().uuid(),
  department_id: z.string().uuid().optional(),
  shift_type: shiftTypeSchema,
  starts_at: z.string().datetime(),
  ends_at: z.string().datetime(),
})

export const clockInResponseSchema = z.object({
  data: shiftSchema,
})

export const clockOutResponseSchema = z.object({
  data: shiftSchema,
})

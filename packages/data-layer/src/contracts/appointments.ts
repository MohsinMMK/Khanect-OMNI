import * as v from 'valibot'
import { UuidSchema, OptionalNullableTextSchema } from './common.js'

export const CreateAppointmentInputSchema = v.object({
  patientId: UuidSchema,
  scheduledAt: v.pipe(v.string(), v.isoTimestamp()),
  reason: v.optional(v.pipe(v.string(), v.minLength(1), v.maxLength(500))),
  providerId: v.optional(UuidSchema),
  locationId: v.optional(UuidSchema),
  status: v.optional(v.picklist(['scheduled', 'confirmed'])),
  notes: v.optional(v.string()),
})
export type CreateAppointmentInput = v.InferOutput<typeof CreateAppointmentInputSchema>

export const AppointmentSchema = v.object({
  id: UuidSchema,
  patientId: UuidSchema,
  scheduledAt: v.string(),
  reason: OptionalNullableTextSchema,
  status: v.string(),
  providerId: v.optional(v.nullable(UuidSchema)),
  locationId: v.optional(v.nullable(UuidSchema)),
  notes: OptionalNullableTextSchema,
})
export type Appointment = v.InferOutput<typeof AppointmentSchema>

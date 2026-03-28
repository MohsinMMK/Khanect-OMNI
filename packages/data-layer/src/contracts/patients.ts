import * as v from 'valibot'

const UuidSchema = v.pipe(v.string(), v.uuid())
const OptionalTextSchema = v.optional(v.pipe(v.string(), v.minLength(1)))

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
})

export const PatientDetailSchema = v.intersect([
  PatientSchema,
  v.object({
    address: OptionalTextSchema,
    emergency_contact: OptionalTextSchema,
  }),
])

export const PatientListInputSchema = v.object({
  limit: v.optional(v.pipe(v.number(), v.minValue(1), v.maxValue(500))),
  offset: v.optional(v.pipe(v.number(), v.minValue(0))),
})

export const PatientByIdInputSchema = v.object({
  id: UuidSchema,
})

export const parsePatient = v.parser(PatientSchema)
export const safeParsePatient = (input: unknown) => v.safeParse(PatientSchema, input)

export type Patient = v.InferOutput<typeof PatientSchema>
export type PatientDetail = v.InferOutput<typeof PatientDetailSchema>
export type PatientListInput = v.InferOutput<typeof PatientListInputSchema>
export type PatientByIdInput = v.InferOutput<typeof PatientByIdInputSchema>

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
})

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
})

export type CreatePatientInput = v.InferOutput<typeof CreatePatientInputSchema>
export type UpdatePatientInput = v.InferOutput<typeof UpdatePatientInputSchema>

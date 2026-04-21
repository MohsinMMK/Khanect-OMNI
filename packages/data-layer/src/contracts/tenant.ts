import * as v from 'valibot'

const OptionalLabelSchema = v.optional(v.pipe(v.string(), v.minLength(1)))

export const TenantProfileSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
  fullName: OptionalLabelSchema,
  role: v.pipe(v.string(), v.minLength(1)),
  isSuperAdmin: v.optional(v.boolean()),
  status: v.optional(v.string()),
})

export const TenantRecordSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
  name: v.pipe(v.string(), v.minLength(1)),
  slug: v.pipe(v.string(), v.minLength(1), v.regex(/^[a-z0-9-]+$/)),
})

export const TenantSessionSchema = v.object({
  tenantId: v.pipe(v.string(), v.uuid()),
  userId: v.pipe(v.string(), v.uuid()),
  tenant: TenantRecordSchema,
  profile: TenantProfileSchema,
})

export const TenantSessionInputSchema = v.pick(TenantSessionSchema, [
  'tenantId',
  'userId',
  'tenant',
  'profile',
])

export const parseTenantSession = v.parser(TenantSessionSchema)
export const safeParseTenantSession = (input: unknown) =>
  v.safeParse(TenantSessionSchema, input)

export type TenantProfile = v.InferOutput<typeof TenantProfileSchema>
export type TenantRecord = v.InferOutput<typeof TenantRecordSchema>
export type TenantSession = v.InferOutput<typeof TenantSessionSchema>
export type TenantSessionInput = v.InferInput<typeof TenantSessionInputSchema>

// --- Mutation schemas (Phase 31) ---

export const UpdateProfileInputSchema = v.object({
  fullName: v.pipe(v.string(), v.minLength(1, 'Name is required'), v.maxLength(200, 'Name too long')),
})

export type UpdateProfileInput = v.InferOutput<typeof UpdateProfileInputSchema>

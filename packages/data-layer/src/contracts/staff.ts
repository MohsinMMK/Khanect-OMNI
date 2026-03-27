import * as v from 'valibot'

const UuidSchema = v.pipe(v.string(), v.uuid())
const OptionalTextSchema = v.optional(v.pipe(v.string(), v.minLength(1)))

export const StaffMemberSchema = v.object({
  id: UuidSchema,
  first_name: v.string(),
  last_name: v.string(),
  email: v.pipe(v.string(), v.email()),
  role: v.string(),
  role_override: OptionalTextSchema,
  created_at: v.string(),
})

export const StaffListInputSchema = v.object({
  limit: v.optional(v.pipe(v.number(), v.minValue(1), v.maxValue(300))),
  offset: v.optional(v.pipe(v.number(), v.minValue(0))),
})

export const parseStaffMember = v.parser(StaffMemberSchema)
export const safeParseStaffMember = (input: unknown) => v.safeParse(StaffMemberSchema, input)

export type StaffMember = v.InferOutput<typeof StaffMemberSchema>
export type StaffListInput = v.InferOutput<typeof StaffListInputSchema>

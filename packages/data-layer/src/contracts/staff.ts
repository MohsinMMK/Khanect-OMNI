import * as v from 'valibot'
import {
  TablePaginationInputSchema,
  TableSortDirectionSchema,
} from './table.js'

const UuidSchema = v.pipe(v.string(), v.uuid())
const OptionalTextSchema = v.optional(v.pipe(v.string(), v.minLength(1)))
const OptionalSearchSchema = v.optional(v.pipe(v.string(), v.minLength(1)))

export const StaffMemberSchema = v.object({
  id: UuidSchema,
  first_name: v.string(),
  last_name: v.string(),
  email: v.pipe(v.string(), v.email()),
  role: v.string(),
  role_override: OptionalTextSchema,
  created_at: v.string(),
})

export const StaffListInputSchema = v.intersect([
  TablePaginationInputSchema,
  v.object({
    search: OptionalSearchSchema,
    sortBy: v.optional(
      v.picklist(['name', 'email', 'role', 'createdAt'] as const),
    ),
    sortDirection: v.optional(TableSortDirectionSchema),
  }),
])

export const CreateStaffInputSchema = v.object({
  first_name: v.pipe(v.string(), v.minLength(1, 'First name is required'), v.maxLength(100, 'First name too long')),
  last_name: v.pipe(v.string(), v.minLength(1, 'Last name is required'), v.maxLength(100, 'Last name too long')),
  email: v.pipe(v.string(), v.email('Enter a valid email')),
  role: v.string(),
})

export const UpdateStaffInputSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
  first_name: v.optional(v.pipe(v.string(), v.minLength(1, 'First name is required'), v.maxLength(100))),
  last_name: v.optional(v.pipe(v.string(), v.minLength(1, 'Last name is required'), v.maxLength(100))),
  email: v.optional(v.pipe(v.string(), v.email('Enter a valid email'))),
  role: v.optional(v.string()),
})

export const parseStaffMember = v.parser(StaffMemberSchema)
export const parseStaffListInput = v.parser(StaffListInputSchema)
export const safeParseStaffMember = (input: unknown) => v.safeParse(StaffMemberSchema, input)

export type StaffMember = v.InferOutput<typeof StaffMemberSchema>
export type StaffListInput = v.InferOutput<typeof StaffListInputSchema>
export type CreateStaffInput = v.InferOutput<typeof CreateStaffInputSchema>
export type UpdateStaffInput = v.InferOutput<typeof UpdateStaffInputSchema>

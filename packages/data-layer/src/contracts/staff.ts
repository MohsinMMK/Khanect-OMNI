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

export const parseStaffMember = v.parser(StaffMemberSchema)
export const parseStaffListInput = v.parser(StaffListInputSchema)
export const safeParseStaffMember = (input: unknown) => v.safeParse(StaffMemberSchema, input)

export type StaffMember = v.InferOutput<typeof StaffMemberSchema>
export type StaffListInput = v.InferOutput<typeof StaffListInputSchema>

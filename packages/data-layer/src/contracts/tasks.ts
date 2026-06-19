import * as v from 'valibot'

const OptionalNullableTextSchema = v.optional(v.nullable(v.string()))

export const TaskStatusSchema = v.picklist([
  'pending',
  'in_progress',
  'completed',
  'cancelled',
] as const)

export const TaskPrioritySchema = v.picklist([
  'low',
  'medium',
  'high',
  'urgent',
] as const)

export const TaskSchema = v.object({
  id: v.string(),
  tenant_id: v.string(),
  assigned_to: v.string(),
  created_by: v.string(),
  title: v.string(),
  description: OptionalNullableTextSchema,
  priority: TaskPrioritySchema,
  status: TaskStatusSchema,
  due_at: OptionalNullableTextSchema,
  completed_at: OptionalNullableTextSchema,
  completed_by: v.optional(v.nullable(v.string())),
  claimed_by: v.optional(v.nullable(v.string())),
  claimed_at: v.optional(v.nullable(v.string())),
  lock_version: v.optional(v.number()),
  created_at: v.string(),
  updated_at: v.string(),
})

export const TaskListResponseSchema = v.object({
  data: v.array(TaskSchema),
  total: v.pipe(v.number(), v.integer(), v.minValue(0)),
  offset: v.pipe(v.number(), v.integer(), v.minValue(0)),
  limit: v.pipe(v.number(), v.integer(), v.minValue(1)),
})

export const TaskListInputSchema = v.optional(
  v.object({
    status: v.optional(TaskStatusSchema),
    priority: v.optional(TaskPrioritySchema),
    assigned_to: v.optional(v.string()),
    limit: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))),
    offset: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0))),
  }),
)

export const parseTask = v.parser(TaskSchema)
export const safeParseTask = (input: unknown) => v.safeParse(TaskSchema, input)
export const parseTaskListResponse = v.parser(TaskListResponseSchema)

export const UpdateTaskInputSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
  status: v.optional(TaskStatusSchema),
  priority: v.optional(TaskPrioritySchema),
  lockVersion: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))),
})

export type TaskStatus = v.InferOutput<typeof TaskStatusSchema>
export type TaskPriority = v.InferOutput<typeof TaskPrioritySchema>
export type Task = v.InferOutput<typeof TaskSchema>
export type TaskListResponse = v.InferOutput<typeof TaskListResponseSchema>
export type TaskListInput = v.InferOutput<typeof TaskListInputSchema>
export type UpdateTaskInput = v.InferOutput<typeof UpdateTaskInputSchema>

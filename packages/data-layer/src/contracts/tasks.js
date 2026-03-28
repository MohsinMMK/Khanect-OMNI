import * as v from 'valibot';
const OptionalNullableTextSchema = v.optional(v.nullable(v.string()));
export const TaskStatusSchema = v.picklist([
    'pending',
    'in_progress',
    'completed',
    'cancelled',
]);
export const TaskPrioritySchema = v.picklist([
    'low',
    'medium',
    'high',
    'urgent',
]);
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
    created_at: v.string(),
    updated_at: v.string(),
});
export const TaskListResponseSchema = v.object({
    data: v.array(TaskSchema),
    total: v.pipe(v.number(), v.integer(), v.minValue(0)),
    offset: v.pipe(v.number(), v.integer(), v.minValue(0)),
    limit: v.pipe(v.number(), v.integer(), v.minValue(1)),
});
export const TaskListInputSchema = v.optional(v.object({
    status: v.optional(TaskStatusSchema),
    priority: v.optional(TaskPrioritySchema),
    assigned_to: v.optional(v.string()),
    limit: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))),
    offset: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0))),
}));
export const parseTask = v.parser(TaskSchema);
export const safeParseTask = (input) => v.safeParse(TaskSchema, input);
export const parseTaskListResponse = v.parser(TaskListResponseSchema);

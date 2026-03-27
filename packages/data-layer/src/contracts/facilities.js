import * as v from 'valibot';
import { TablePaginationInputSchema, TableSortDirectionSchema, } from './table.js';
const UuidSchema = v.pipe(v.string(), v.uuid());
const OptionalSearchSchema = v.optional(v.pipe(v.string(), v.minLength(1)));
export const FacilitiesJobStatusSchema = v.picklist([
    'pending',
    'in_progress',
    'completed',
    'overdue',
]);
export const FacilitiesJobPrioritySchema = v.picklist([
    'low',
    'medium',
    'high',
    'urgent',
]);
export const FacilitiesJobSchema = v.object({
    id: UuidSchema,
    title: v.string(),
    description: v.optional(v.string()),
    status: FacilitiesJobStatusSchema,
    priority: FacilitiesJobPrioritySchema,
    assigned_to: v.optional(UuidSchema),
    due_at: v.optional(v.string()),
    created_at: v.string(),
});
export const FacilitiesAlertSeveritySchema = v.picklist([
    'info',
    'warning',
    'critical',
]);
export const FacilitiesAlertSchema = v.object({
    id: UuidSchema,
    title: v.string(),
    severity: FacilitiesAlertSeveritySchema,
    created_at: v.string(),
    resolved: v.boolean(),
});
const FacilitiesJobListFieldsSchema = v.object({
    search: OptionalSearchSchema,
    sortBy: v.optional(v.picklist(['createdAt', 'dueAt', 'priority', 'status'])),
    sortDirection: v.optional(TableSortDirectionSchema),
    status: v.optional(v.array(FacilitiesJobStatusSchema)),
    priority: v.optional(v.array(FacilitiesJobPrioritySchema)),
    assignedTo: v.optional(UuidSchema),
});
export const FacilitiesJobListInputSchema = v.intersect([
    TablePaginationInputSchema,
    FacilitiesJobListFieldsSchema,
]);
const FacilitiesAlertListFieldsSchema = v.object({
    search: OptionalSearchSchema,
    sortBy: v.optional(v.picklist(['createdAt', 'severity', 'resolved'])),
    sortDirection: v.optional(TableSortDirectionSchema),
    severity: v.optional(v.array(FacilitiesAlertSeveritySchema)),
    resolved: v.optional(v.boolean()),
});
export const FacilitiesAlertListInputSchema = v.intersect([
    TablePaginationInputSchema,
    FacilitiesAlertListFieldsSchema,
]);
const FacilitiesHistoryListFieldsSchema = v.object({
    search: OptionalSearchSchema,
    sortBy: v.optional(v.picklist(['createdAt', 'title', 'priority'])),
    sortDirection: v.optional(TableSortDirectionSchema),
    from: v.optional(v.string()),
    to: v.optional(v.string()),
});
export const FacilitiesHistoryListInputSchema = v.intersect([
    TablePaginationInputSchema,
    FacilitiesHistoryListFieldsSchema,
]);
export const parseFacilitiesJob = v.parser(FacilitiesJobSchema);
export const safeParseFacilitiesJob = (input) => v.safeParse(FacilitiesJobSchema, input);
export const parseFacilitiesAlert = v.parser(FacilitiesAlertSchema);
export const safeParseFacilitiesAlert = (input) => v.safeParse(FacilitiesAlertSchema, input);

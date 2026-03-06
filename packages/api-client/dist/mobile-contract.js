import { initTRPC } from '@trpc/server';
import { z } from 'zod';
import { mobileAlertsListInputSchema, mobilePatientCreateInputSchema, mobilePatientGetInputSchema, mobilePatientsListInputSchema, mobilePushRegisterInputSchema, mobilePushUnregisterInputSchema, mobileScanLookupInputSchema, mobileTaskGetInputSchema, mobileTasksListInputSchema, mobileTaskUpdateInputSchema, mobileWardsListInputSchema, scheduleEventCreateInputSchema, scheduleEventsListInputSchema, scheduleEventSetStatusInputSchema, scheduleEventUpdateInputSchema, } from './schemas.js';
const t = initTRPC.create();
const router = t.router;
const procedure = t.procedure;
const appointmentStatusSchema = z.enum([
    'scheduled',
    'confirmed',
    'completed',
    'cancelled',
    'no_show',
]);
const taskStatusSchema = z.enum(['pending', 'in_progress', 'completed', 'cancelled']);
const taskPrioritySchema = z.enum(['low', 'medium', 'high', 'urgent']);
const nullableStringSchema = z.string().nullable().optional();
const mobileTaskSchema = z.object({
    id: z.string(),
    tenant_id: z.string(),
    assigned_to: z.string(),
    created_by: z.string(),
    title: z.string(),
    description: nullableStringSchema,
    priority: taskPrioritySchema,
    status: taskStatusSchema,
    due_at: nullableStringSchema,
    completed_at: nullableStringSchema,
    created_at: z.string(),
    updated_at: z.string(),
});
const mobileTaskListResponseSchema = z.object({
    data: z.array(mobileTaskSchema),
    total: z.number().int().nonnegative(),
    offset: z.number().int().nonnegative(),
    limit: z.number().int().positive(),
});
const mobileTaskResponseSchema = z.object({
    data: mobileTaskSchema,
});
const mobilePatientSummarySchema = z.object({
    id: z.string(),
    first_name: z.string(),
    last_name: z.string(),
    date_of_birth: nullableStringSchema,
    phone: nullableStringSchema,
    blood_group: nullableStringSchema,
    allergies: nullableStringSchema,
    created_at: z.string(),
});
const mobilePatientListResponseSchema = z.object({
    data: z.array(mobilePatientSummarySchema),
    total: z.number().int().nonnegative(),
    offset: z.number().int().nonnegative(),
    limit: z.number().int().positive(),
});
const mobilePatientAppointmentSchema = z.object({
    id: z.string(),
    scheduled_at: z.string(),
    status: z.string(),
    reason: nullableStringSchema,
    notes: nullableStringSchema,
});
const mobilePatientTaskSummarySchema = z.object({
    id: z.string(),
    title: z.string(),
    status: z.string(),
    priority: z.string(),
    due_at: nullableStringSchema,
});
const mobileCurrentBedSchema = z
    .object({
    id: z.string(),
    bed_number: z.string(),
    ward_id: z.string(),
    status: z.string(),
})
    .nullable()
    .optional();
const mobilePatientDetailSchema = z.object({
    id: z.string(),
    tenant_id: z.string(),
    first_name: z.string(),
    last_name: z.string(),
    date_of_birth: nullableStringSchema,
    phone: nullableStringSchema,
    email: nullableStringSchema,
    address: nullableStringSchema,
    emergency_contact_name: nullableStringSchema,
    emergency_contact_phone: nullableStringSchema,
    blood_group: nullableStringSchema,
    allergies: nullableStringSchema,
    created_at: z.string(),
    updated_at: z.string(),
    appointments: z.array(mobilePatientAppointmentSchema),
    tasks: z.array(mobilePatientTaskSummarySchema),
    currentBed: mobileCurrentBedSchema,
});
const mobilePatientDetailResponseSchema = z.object({
    data: mobilePatientDetailSchema,
});
const mobilePatientCreateResponseSchema = z.object({
    data: z.object({
        id: z.string(),
        first_name: z.string(),
        last_name: z.string(),
        date_of_birth: nullableStringSchema,
        gender: z.string(),
        phone: z.string(),
        email: nullableStringSchema,
        address: nullableStringSchema,
        emergency_contact_name: nullableStringSchema,
        emergency_contact_phone: nullableStringSchema,
        blood_group: nullableStringSchema,
        allergies: z.union([z.string(), z.array(z.string())]).nullable().optional(),
        created_at: z.string(),
        updated_at: z.string(),
    }),
});
const mobileWardBedSchema = z.object({
    id: z.string(),
    bed_number: z.string(),
    status: z.string(),
    ward_id: z.string(),
    patient_id: nullableStringSchema,
    updated_at: z.string().optional(),
});
const mobileWardSummarySchema = z.object({
    id: z.string(),
    name: z.string(),
    beds: z.array(mobileWardBedSchema),
    occupied: z.number().int().nonnegative(),
    available: z.number().int().nonnegative(),
});
const mobileWardsListResponseSchema = z.object({
    data: z.array(mobileWardSummarySchema),
    totalBeds: z.number().int().nonnegative(),
    occupiedBeds: z.number().int().nonnegative(),
    availableBeds: z.number().int().nonnegative(),
});
const mobileAlertSchema = z.object({
    id: z.string(),
    type: z.string(),
    severity: z.string(),
    title: z.string(),
    description: z.string(),
    createdAt: z.string(),
    entityId: z.string(),
    entityType: z.string(),
});
const mobileAlertsListResponseSchema = z.object({
    data: z.array(mobileAlertSchema),
    total: z.number().int().nonnegative(),
});
const mobileScannedPatientSchema = z.object({
    id: z.string(),
    first_name: z.string(),
    last_name: z.string(),
    date_of_birth: nullableStringSchema,
    blood_group: nullableStringSchema,
    allergies: nullableStringSchema,
    phone: nullableStringSchema,
});
const mobileScanLookupResponseSchema = z.object({
    data: z.object({
        patient: mobileScannedPatientSchema,
        currentBed: z
            .object({
            id: z.string(),
            bed_number: z.string(),
            ward_id: z.string(),
        })
            .nullable()
            .optional(),
    }),
});
const mobileScheduleTimelineEventSchema = z.object({
    id: z.string(),
    kind: z.enum(['appointment', 'task']),
    tenant_id: z.string(),
    starts_at: z.string(),
    ends_at: z.string(),
    status: z.string(),
    title: z.string(),
    notes: nullableStringSchema,
    patient_id: nullableStringSchema,
    provider_id: nullableStringSchema,
    assignee_id: nullableStringSchema,
});
const mobileScheduleEventsListResponseSchema = z.object({
    data: z.array(mobileScheduleTimelineEventSchema),
    total: z.number().int().nonnegative(),
    from: z.string(),
    to: z.string(),
    limit: z.number().int().positive(),
    offset: z.number().int().nonnegative(),
});
const mobileScheduleEventSchema = z.object({
    id: z.string(),
    tenant_id: z.string(),
    patient_id: z.string(),
    provider_id: z.string(),
    scheduled_at: z.string(),
    duration_minutes: z.number().int().positive(),
    status: appointmentStatusSchema,
    notes: nullableStringSchema,
    reason: nullableStringSchema,
    created_at: z.string(),
    updated_at: z.string(),
    ends_at: z.string(),
});
const mobileScheduleEventResponseSchema = z.object({
    data: mobileScheduleEventSchema,
});
const mobilePushMutationResponseSchema = z.object({
    success: z.boolean(),
});
function createTypeOnlyResolver() {
    return async () => {
        throw new Error('The mobile tRPC contract router is type-only and must not execute at runtime.');
    };
}
export const mobileAppRouter = router({
    mobile: router({
        tasks: router({
            list: procedure
                .input(mobileTasksListInputSchema)
                .output(mobileTaskListResponseSchema)
                .query(createTypeOnlyResolver()),
            get: procedure
                .input(mobileTaskGetInputSchema)
                .output(mobileTaskResponseSchema)
                .query(createTypeOnlyResolver()),
            update: procedure
                .input(mobileTaskUpdateInputSchema)
                .output(mobileTaskResponseSchema)
                .mutation(createTypeOnlyResolver()),
        }),
        patients: router({
            list: procedure
                .input(mobilePatientsListInputSchema)
                .output(mobilePatientListResponseSchema)
                .query(createTypeOnlyResolver()),
            get: procedure
                .input(mobilePatientGetInputSchema)
                .output(mobilePatientDetailResponseSchema)
                .query(createTypeOnlyResolver()),
            create: procedure
                .input(mobilePatientCreateInputSchema)
                .output(mobilePatientCreateResponseSchema)
                .mutation(createTypeOnlyResolver()),
        }),
        wards: router({
            list: procedure
                .input(mobileWardsListInputSchema)
                .output(mobileWardsListResponseSchema)
                .query(createTypeOnlyResolver()),
        }),
        alerts: router({
            list: procedure
                .input(mobileAlertsListInputSchema)
                .output(mobileAlertsListResponseSchema)
                .query(createTypeOnlyResolver()),
        }),
        scan: router({
            lookup: procedure
                .input(mobileScanLookupInputSchema)
                .output(mobileScanLookupResponseSchema)
                .mutation(createTypeOnlyResolver()),
        }),
        schedule: router({
            events: router({
                list: procedure
                    .input(scheduleEventsListInputSchema)
                    .output(mobileScheduleEventsListResponseSchema)
                    .query(createTypeOnlyResolver()),
                create: procedure
                    .input(scheduleEventCreateInputSchema)
                    .output(mobileScheduleEventResponseSchema)
                    .mutation(createTypeOnlyResolver()),
                update: procedure
                    .input(scheduleEventUpdateInputSchema)
                    .output(mobileScheduleEventResponseSchema)
                    .mutation(createTypeOnlyResolver()),
                setStatus: procedure
                    .input(scheduleEventSetStatusInputSchema)
                    .output(mobileScheduleEventResponseSchema)
                    .mutation(createTypeOnlyResolver()),
            }),
        }),
        push: router({
            register: procedure
                .input(mobilePushRegisterInputSchema)
                .output(mobilePushMutationResponseSchema)
                .mutation(createTypeOnlyResolver()),
            unregister: procedure
                .input(mobilePushUnregisterInputSchema)
                .output(mobilePushMutationResponseSchema)
                .mutation(createTypeOnlyResolver()),
        }),
    }),
});

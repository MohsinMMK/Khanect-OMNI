import { z } from 'zod';
/**
 * Tenant validation schemas
 */
export declare const tenantSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    slug: z.ZodString;
}, z.core.$strip>;
export declare const createTenantSchema: z.ZodObject<{
    name: z.ZodString;
    slug: z.ZodString;
}, z.core.$strip>;
/**
 * Patient validation schemas
 */
export declare const createPatientSchema: z.ZodObject<{
    first_name: z.ZodString;
    last_name: z.ZodString;
    date_of_birth: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    email: z.ZodOptional<z.ZodString>;
    address: z.ZodOptional<z.ZodString>;
    emergency_contact_name: z.ZodOptional<z.ZodString>;
    emergency_contact_phone: z.ZodOptional<z.ZodString>;
    blood_group: z.ZodOptional<z.ZodString>;
    allergies: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const updatePatientSchema: z.ZodObject<{
    first_name: z.ZodOptional<z.ZodString>;
    last_name: z.ZodOptional<z.ZodString>;
    date_of_birth: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    phone: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    email: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    address: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    emergency_contact_name: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    emergency_contact_phone: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    blood_group: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    allergies: z.ZodOptional<z.ZodOptional<z.ZodString>>;
}, z.core.$strip>;
/**
 * Appointment validation schemas
 */
export declare const appointmentStatusSchema: z.ZodEnum<{
    scheduled: "scheduled";
    confirmed: "confirmed";
    completed: "completed";
    cancelled: "cancelled";
    no_show: "no_show";
}>;
export declare const createAppointmentSchema: z.ZodObject<{
    patient_id: z.ZodString;
    provider_id: z.ZodString;
    scheduled_at: z.ZodString;
    duration_minutes: z.ZodNumber;
    notes: z.ZodOptional<z.ZodString>;
    reason: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const updateAppointmentSchema: z.ZodObject<{
    scheduled_at: z.ZodOptional<z.ZodString>;
    duration_minutes: z.ZodOptional<z.ZodNumber>;
    status: z.ZodOptional<z.ZodEnum<{
        scheduled: "scheduled";
        confirmed: "confirmed";
        completed: "completed";
        cancelled: "cancelled";
        no_show: "no_show";
    }>>;
    notes: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const scheduleQuerySchema: z.ZodObject<{
    from: z.ZodString;
    to: z.ZodString;
    provider_id: z.ZodOptional<z.ZodString>;
    patient_id: z.ZodOptional<z.ZodString>;
    status: z.ZodPipe<z.ZodTransform<unknown, unknown>, z.ZodOptional<z.ZodArray<z.ZodEnum<{
        scheduled: "scheduled";
        confirmed: "confirmed";
        completed: "completed";
        cancelled: "cancelled";
        no_show: "no_show";
    }>>>>;
    limit: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    offset: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
}, z.core.$strip>;
export declare const createScheduleAppointmentSchema: z.ZodObject<{
    patient_id: z.ZodString;
    provider_id: z.ZodString;
    scheduled_at: z.ZodString;
    duration_minutes: z.ZodNumber;
    notes: z.ZodOptional<z.ZodString>;
    reason: z.ZodOptional<z.ZodString>;
    status: z.ZodDefault<z.ZodEnum<{
        scheduled: "scheduled";
        confirmed: "confirmed";
    }>>;
}, z.core.$strip>;
/**
 * Task validation schemas
 */
export declare const createTaskSchema: z.ZodObject<{
    assigned_to: z.ZodString;
    title: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    priority: z.ZodEnum<{
        low: "low";
        medium: "medium";
        high: "high";
        urgent: "urgent";
    }>;
    due_at: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const updateTaskSchema: z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    priority: z.ZodOptional<z.ZodEnum<{
        low: "low";
        medium: "medium";
        high: "high";
        urgent: "urgent";
    }>>;
    status: z.ZodOptional<z.ZodEnum<{
        completed: "completed";
        cancelled: "cancelled";
        pending: "pending";
        in_progress: "in_progress";
    }>>;
    due_at: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
/**
 * Auth validation schemas
 */
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, z.core.$strip>;
export declare const registerSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
    first_name: z.ZodString;
    last_name: z.ZodString;
    tenant_id: z.ZodString;
    role: z.ZodEnum<{
        admin: "admin";
        provider: "provider";
        staff: "staff";
        patient: "patient";
    }>;
}, z.core.$strip>;
/**
 * Type exports
 */
export type CreateTenantInput = z.infer<typeof createTenantSchema>;
export type CreatePatientInput = z.infer<typeof createPatientSchema>;
export type UpdatePatientInput = z.infer<typeof updatePatientSchema>;
export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
export type UpdateAppointmentInput = z.infer<typeof updateAppointmentSchema>;
export type ScheduleQueryInput = z.infer<typeof scheduleQuerySchema>;
export type CreateScheduleAppointmentInput = z.infer<typeof createScheduleAppointmentSchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;

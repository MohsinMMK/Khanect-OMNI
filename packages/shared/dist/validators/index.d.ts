import { z } from 'zod';
/**
 * Tenant validation schemas
 */
export declare const tenantSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    slug: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    name: string;
    slug: string;
}, {
    id: string;
    name: string;
    slug: string;
}>;
export declare const createTenantSchema: z.ZodObject<{
    name: z.ZodString;
    slug: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    slug: string;
}, {
    name: string;
    slug: string;
}>;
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
}, "strip", z.ZodTypeAny, {
    first_name: string;
    last_name: string;
    date_of_birth?: string | undefined;
    phone?: string | undefined;
    email?: string | undefined;
    address?: string | undefined;
    emergency_contact_name?: string | undefined;
    emergency_contact_phone?: string | undefined;
    blood_group?: string | undefined;
    allergies?: string | undefined;
}, {
    first_name: string;
    last_name: string;
    date_of_birth?: string | undefined;
    phone?: string | undefined;
    email?: string | undefined;
    address?: string | undefined;
    emergency_contact_name?: string | undefined;
    emergency_contact_phone?: string | undefined;
    blood_group?: string | undefined;
    allergies?: string | undefined;
}>;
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
}, "strip", z.ZodTypeAny, {
    first_name?: string | undefined;
    last_name?: string | undefined;
    date_of_birth?: string | undefined;
    phone?: string | undefined;
    email?: string | undefined;
    address?: string | undefined;
    emergency_contact_name?: string | undefined;
    emergency_contact_phone?: string | undefined;
    blood_group?: string | undefined;
    allergies?: string | undefined;
}, {
    first_name?: string | undefined;
    last_name?: string | undefined;
    date_of_birth?: string | undefined;
    phone?: string | undefined;
    email?: string | undefined;
    address?: string | undefined;
    emergency_contact_name?: string | undefined;
    emergency_contact_phone?: string | undefined;
    blood_group?: string | undefined;
    allergies?: string | undefined;
}>;
/**
 * Appointment validation schemas
 */
export declare const appointmentStatusSchema: z.ZodEnum<["scheduled", "confirmed", "completed", "cancelled", "no_show"]>;
export declare const createAppointmentSchema: z.ZodObject<{
    patient_id: z.ZodString;
    provider_id: z.ZodString;
    scheduled_at: z.ZodString;
    duration_minutes: z.ZodNumber;
    notes: z.ZodOptional<z.ZodString>;
    reason: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    patient_id: string;
    provider_id: string;
    scheduled_at: string;
    duration_minutes: number;
    notes?: string | undefined;
    reason?: string | undefined;
}, {
    patient_id: string;
    provider_id: string;
    scheduled_at: string;
    duration_minutes: number;
    notes?: string | undefined;
    reason?: string | undefined;
}>;
export declare const updateAppointmentSchema: z.ZodObject<{
    scheduled_at: z.ZodOptional<z.ZodString>;
    duration_minutes: z.ZodOptional<z.ZodNumber>;
    status: z.ZodOptional<z.ZodEnum<["scheduled", "confirmed", "completed", "cancelled", "no_show"]>>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status?: "scheduled" | "confirmed" | "completed" | "cancelled" | "no_show" | undefined;
    scheduled_at?: string | undefined;
    duration_minutes?: number | undefined;
    notes?: string | undefined;
}, {
    status?: "scheduled" | "confirmed" | "completed" | "cancelled" | "no_show" | undefined;
    scheduled_at?: string | undefined;
    duration_minutes?: number | undefined;
    notes?: string | undefined;
}>;
export declare const scheduleQuerySchema: z.ZodEffects<z.ZodObject<{
    from: z.ZodString;
    to: z.ZodString;
    provider_id: z.ZodOptional<z.ZodString>;
    patient_id: z.ZodOptional<z.ZodString>;
    status: z.ZodEffects<z.ZodOptional<z.ZodArray<z.ZodEnum<["scheduled", "confirmed", "completed", "cancelled", "no_show"]>, "many">>, ("scheduled" | "confirmed" | "completed" | "cancelled" | "no_show")[] | undefined, unknown>;
    limit: z.ZodDefault<z.ZodNumber>;
    offset: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    from: string;
    to: string;
    limit: number;
    offset: number;
    status?: ("scheduled" | "confirmed" | "completed" | "cancelled" | "no_show")[] | undefined;
    patient_id?: string | undefined;
    provider_id?: string | undefined;
}, {
    from: string;
    to: string;
    status?: unknown;
    patient_id?: string | undefined;
    provider_id?: string | undefined;
    limit?: number | undefined;
    offset?: number | undefined;
}>, {
    from: string;
    to: string;
    limit: number;
    offset: number;
    status?: ("scheduled" | "confirmed" | "completed" | "cancelled" | "no_show")[] | undefined;
    patient_id?: string | undefined;
    provider_id?: string | undefined;
}, {
    from: string;
    to: string;
    status?: unknown;
    patient_id?: string | undefined;
    provider_id?: string | undefined;
    limit?: number | undefined;
    offset?: number | undefined;
}>;
export declare const createScheduleAppointmentSchema: z.ZodObject<{
    patient_id: z.ZodString;
    provider_id: z.ZodString;
    scheduled_at: z.ZodString;
    duration_minutes: z.ZodNumber;
    notes: z.ZodOptional<z.ZodString>;
    reason: z.ZodOptional<z.ZodString>;
} & {
    status: z.ZodDefault<z.ZodEnum<["scheduled", "confirmed"]>>;
}, "strip", z.ZodTypeAny, {
    status: "scheduled" | "confirmed";
    patient_id: string;
    provider_id: string;
    scheduled_at: string;
    duration_minutes: number;
    notes?: string | undefined;
    reason?: string | undefined;
}, {
    patient_id: string;
    provider_id: string;
    scheduled_at: string;
    duration_minutes: number;
    status?: "scheduled" | "confirmed" | undefined;
    notes?: string | undefined;
    reason?: string | undefined;
}>;
/**
 * Task validation schemas
 */
export declare const createTaskSchema: z.ZodObject<{
    assigned_to: z.ZodString;
    title: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    priority: z.ZodEnum<["low", "medium", "high", "urgent"]>;
    due_at: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    assigned_to: string;
    title: string;
    priority: "low" | "medium" | "high" | "urgent";
    description?: string | undefined;
    due_at?: string | undefined;
}, {
    assigned_to: string;
    title: string;
    priority: "low" | "medium" | "high" | "urgent";
    description?: string | undefined;
    due_at?: string | undefined;
}>;
export declare const updateTaskSchema: z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    priority: z.ZodOptional<z.ZodEnum<["low", "medium", "high", "urgent"]>>;
    status: z.ZodOptional<z.ZodEnum<["pending", "in_progress", "completed", "cancelled"]>>;
    due_at: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status?: "completed" | "cancelled" | "pending" | "in_progress" | undefined;
    title?: string | undefined;
    description?: string | undefined;
    priority?: "low" | "medium" | "high" | "urgent" | undefined;
    due_at?: string | undefined;
}, {
    status?: "completed" | "cancelled" | "pending" | "in_progress" | undefined;
    title?: string | undefined;
    description?: string | undefined;
    priority?: "low" | "medium" | "high" | "urgent" | undefined;
    due_at?: string | undefined;
}>;
/**
 * Auth validation schemas
 */
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
}, {
    email: string;
    password: string;
}>;
export declare const registerSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
    first_name: z.ZodString;
    last_name: z.ZodString;
    tenant_id: z.ZodString;
    role: z.ZodEnum<["admin", "provider", "staff", "patient"]>;
}, "strip", z.ZodTypeAny, {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    tenant_id: string;
    role: "admin" | "provider" | "staff" | "patient";
}, {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    tenant_id: string;
    role: "admin" | "provider" | "staff" | "patient";
}>;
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

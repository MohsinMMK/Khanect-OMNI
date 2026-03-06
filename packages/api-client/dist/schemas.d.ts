import { z } from 'zod';
export declare const scheduleEventsListInputSchema: z.ZodObject<{
    from: z.ZodOptional<z.ZodString>;
    to: z.ZodOptional<z.ZodString>;
    provider_id: z.ZodOptional<z.ZodString>;
    patient_id: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodArray<z.ZodEnum<{
        scheduled: "scheduled";
        confirmed: "confirmed";
        completed: "completed";
        cancelled: "cancelled";
        no_show: "no_show";
    }>>>;
    include_tasks: z.ZodOptional<z.ZodBoolean>;
    limit: z.ZodOptional<z.ZodNumber>;
    offset: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
export declare const scheduleEventCreateInputSchema: z.ZodObject<{
    patient_id: z.ZodOptional<z.ZodString>;
    provider_id: z.ZodString;
    scheduled_at: z.ZodString;
    duration_minutes: z.ZodNumber;
    notes: z.ZodOptional<z.ZodString>;
    reason: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodEnum<{
        scheduled: "scheduled";
        confirmed: "confirmed";
    }>>;
}, z.core.$strip>;
export declare const scheduleEventUpdateInputSchema: z.ZodObject<{
    id: z.ZodString;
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
    reason: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const scheduleEventSetStatusInputSchema: z.ZodObject<{
    id: z.ZodString;
    status: z.ZodEnum<{
        scheduled: "scheduled";
        confirmed: "confirmed";
        completed: "completed";
        cancelled: "cancelled";
        no_show: "no_show";
    }>;
}, z.core.$strip>;
export declare const mobileTasksListInputSchema: z.ZodObject<{
    status: z.ZodOptional<z.ZodArray<z.ZodEnum<{
        completed: "completed";
        cancelled: "cancelled";
        pending: "pending";
        in_progress: "in_progress";
    }>>>;
    priority: z.ZodOptional<z.ZodArray<z.ZodEnum<{
        low: "low";
        medium: "medium";
        high: "high";
        urgent: "urgent";
    }>>>;
    limit: z.ZodOptional<z.ZodNumber>;
    offset: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
export declare const mobileTaskGetInputSchema: z.ZodObject<{
    id: z.ZodString;
}, z.core.$strip>;
export declare const mobileTaskUpdateInputSchema: z.ZodObject<{
    id: z.ZodString;
    status: z.ZodOptional<z.ZodEnum<{
        completed: "completed";
        cancelled: "cancelled";
        pending: "pending";
        in_progress: "in_progress";
    }>>;
    priority: z.ZodOptional<z.ZodEnum<{
        low: "low";
        medium: "medium";
        high: "high";
        urgent: "urgent";
    }>>;
}, z.core.$strip>;
export declare const mobilePatientsListInputSchema: z.ZodObject<{
    ward_id: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodString>;
    limit: z.ZodOptional<z.ZodNumber>;
    offset: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
export declare const mobilePatientGetInputSchema: z.ZodObject<{
    id: z.ZodString;
}, z.core.$strip>;
export declare const mobilePatientCreateInputSchema: z.ZodObject<{
    first_name: z.ZodString;
    last_name: z.ZodString;
    date_of_birth: z.ZodOptional<z.ZodString>;
    gender: z.ZodEnum<{
        unknown: "unknown";
        male: "male";
        female: "female";
        other: "other";
    }>;
    phone: z.ZodString;
    email: z.ZodOptional<z.ZodString>;
    address: z.ZodOptional<z.ZodString>;
    emergency_contact_name: z.ZodOptional<z.ZodString>;
    emergency_contact_phone: z.ZodOptional<z.ZodString>;
    blood_group: z.ZodOptional<z.ZodString>;
    allergies: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodArray<z.ZodString>]>>;
}, z.core.$strip>;
export declare const mobileWardsListInputSchema: z.ZodObject<{}, z.core.$strip>;
export declare const mobileAlertsListInputSchema: z.ZodObject<{
    limit: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
export declare const mobileScanLookupInputSchema: z.ZodObject<{
    barcode: z.ZodString;
}, z.core.$strip>;
export declare const mobileSyncDeltaInputSchema: z.ZodObject<{
    last_sync_at: z.ZodOptional<z.ZodString>;
    entities: z.ZodArray<z.ZodEnum<{
        patients: "patients";
        appointments: "appointments";
        tasks: "tasks";
        staff: "staff";
    }>>;
    limit: z.ZodOptional<z.ZodNumber>;
    cursor: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const mobileUploadInitInputSchema: z.ZodObject<{
    filename: z.ZodString;
    mime_type: z.ZodString;
    size: z.ZodNumber;
}, z.core.$strip>;
export declare const mobileUploadStatusInputSchema: z.ZodObject<{
    id: z.ZodString;
}, z.core.$strip>;
export declare const mobilePushRegisterInputSchema: z.ZodObject<{
    token: z.ZodString;
    platform: z.ZodEnum<{
        ios: "ios";
        android: "android";
        web: "web";
    }>;
    device_info: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
}, z.core.$strip>;
export declare const mobilePushUnregisterInputSchema: z.ZodObject<{
    token: z.ZodString;
}, z.core.$strip>;
export declare const abdmAuditListInputSchema: z.ZodObject<{
    patient_id: z.ZodOptional<z.ZodString>;
    event_type: z.ZodOptional<z.ZodEnum<{
        data_access: "data_access";
        consent_granted: "consent_granted";
        consent_revoked: "consent_revoked";
        data_export: "data_export";
        data_deletion: "data_deletion";
        login: "login";
        logout: "logout";
        failed_auth: "failed_auth";
    }>>;
    date_from: z.ZodOptional<z.ZodString>;
    date_to: z.ZodOptional<z.ZodString>;
    limit: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
export declare const abdmConsentRequestInputSchema: z.ZodObject<{
    patient_id: z.ZodString;
    purpose: z.ZodEnum<{
        treatment: "treatment";
        payment: "payment";
        research: "research";
        public_health: "public_health";
        healthcare_operations: "healthcare_operations";
    }>;
    purpose_description: z.ZodString;
    data_categories: z.ZodArray<z.ZodEnum<{
        demographic: "demographic";
        clinical: "clinical";
        diagnostic: "diagnostic";
        prescription: "prescription";
        financial: "financial";
        insurance: "insurance";
    }>>;
    access_level: z.ZodEnum<{
        read: "read";
        write: "write";
        full: "full";
    }>;
    valid_until: z.ZodString;
}, z.core.$strip>;
export declare const abdmConsentGetInputSchema: z.ZodObject<{
    id: z.ZodString;
}, z.core.$strip>;
export declare const abdmConsentGrantInputSchema: z.ZodObject<{
    id: z.ZodString;
}, z.core.$strip>;
export declare const abdmConsentRevokeInputSchema: z.ZodObject<{
    id: z.ZodString;
    reason: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const abdmHealthRecordsDiscoverInputSchema: z.ZodObject<{
    patient_id: z.ZodString;
    hip_id: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const abdmHealthRecordsFetchInputSchema: z.ZodObject<{
    patient_id: z.ZodString;
    consent_id: z.ZodString;
    date_from: z.ZodOptional<z.ZodString>;
    date_to: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type ScheduleEventsListInput = z.infer<typeof scheduleEventsListInputSchema>;
export type ScheduleEventCreateInput = z.infer<typeof scheduleEventCreateInputSchema>;
export type ScheduleEventUpdateInput = z.infer<typeof scheduleEventUpdateInputSchema>;
export type ScheduleEventSetStatusInput = z.infer<typeof scheduleEventSetStatusInputSchema>;
export type MobileTasksListInput = z.infer<typeof mobileTasksListInputSchema>;
export type MobileTaskGetInput = z.infer<typeof mobileTaskGetInputSchema>;
export type MobileTaskUpdateInput = z.infer<typeof mobileTaskUpdateInputSchema>;
export type MobilePatientsListInput = z.infer<typeof mobilePatientsListInputSchema>;
export type MobilePatientGetInput = z.infer<typeof mobilePatientGetInputSchema>;
export type MobilePatientCreateInput = z.infer<typeof mobilePatientCreateInputSchema>;
export type MobileWardsListInput = z.infer<typeof mobileWardsListInputSchema>;
export type MobileAlertsListInput = z.infer<typeof mobileAlertsListInputSchema>;
export type MobileScanLookupInput = z.infer<typeof mobileScanLookupInputSchema>;
export type MobileSyncDeltaInput = z.infer<typeof mobileSyncDeltaInputSchema>;
export type MobileUploadInitInput = z.infer<typeof mobileUploadInitInputSchema>;
export type MobileUploadStatusInput = z.infer<typeof mobileUploadStatusInputSchema>;
export type MobilePushRegisterInput = z.infer<typeof mobilePushRegisterInputSchema>;
export type MobilePushUnregisterInput = z.infer<typeof mobilePushUnregisterInputSchema>;

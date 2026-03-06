import { z } from 'zod';
declare const mobileTaskSchema: z.ZodObject<{
    id: z.ZodString;
    tenant_id: z.ZodString;
    assigned_to: z.ZodString;
    created_by: z.ZodString;
    title: z.ZodString;
    description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    priority: z.ZodEnum<{
        low: "low";
        medium: "medium";
        high: "high";
        urgent: "urgent";
    }>;
    status: z.ZodEnum<{
        completed: "completed";
        cancelled: "cancelled";
        pending: "pending";
        in_progress: "in_progress";
    }>;
    due_at: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    completed_at: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    created_at: z.ZodString;
    updated_at: z.ZodString;
}, z.core.$strip>;
declare const mobileTaskListResponseSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        tenant_id: z.ZodString;
        assigned_to: z.ZodString;
        created_by: z.ZodString;
        title: z.ZodString;
        description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        priority: z.ZodEnum<{
            low: "low";
            medium: "medium";
            high: "high";
            urgent: "urgent";
        }>;
        status: z.ZodEnum<{
            completed: "completed";
            cancelled: "cancelled";
            pending: "pending";
            in_progress: "in_progress";
        }>;
        due_at: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        completed_at: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        created_at: z.ZodString;
        updated_at: z.ZodString;
    }, z.core.$strip>>;
    total: z.ZodNumber;
    offset: z.ZodNumber;
    limit: z.ZodNumber;
}, z.core.$strip>;
declare const mobileTaskResponseSchema: z.ZodObject<{
    data: z.ZodObject<{
        id: z.ZodString;
        tenant_id: z.ZodString;
        assigned_to: z.ZodString;
        created_by: z.ZodString;
        title: z.ZodString;
        description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        priority: z.ZodEnum<{
            low: "low";
            medium: "medium";
            high: "high";
            urgent: "urgent";
        }>;
        status: z.ZodEnum<{
            completed: "completed";
            cancelled: "cancelled";
            pending: "pending";
            in_progress: "in_progress";
        }>;
        due_at: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        completed_at: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        created_at: z.ZodString;
        updated_at: z.ZodString;
    }, z.core.$strip>;
}, z.core.$strip>;
declare const mobilePatientSummarySchema: z.ZodObject<{
    id: z.ZodString;
    first_name: z.ZodString;
    last_name: z.ZodString;
    date_of_birth: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    phone: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    blood_group: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    allergies: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    created_at: z.ZodString;
}, z.core.$strip>;
declare const mobilePatientListResponseSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        first_name: z.ZodString;
        last_name: z.ZodString;
        date_of_birth: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        phone: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        blood_group: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        allergies: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        created_at: z.ZodString;
    }, z.core.$strip>>;
    total: z.ZodNumber;
    offset: z.ZodNumber;
    limit: z.ZodNumber;
}, z.core.$strip>;
declare const mobilePatientDetailSchema: z.ZodObject<{
    id: z.ZodString;
    tenant_id: z.ZodString;
    first_name: z.ZodString;
    last_name: z.ZodString;
    date_of_birth: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    phone: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    email: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    address: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    emergency_contact_name: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    emergency_contact_phone: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    blood_group: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    allergies: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    created_at: z.ZodString;
    updated_at: z.ZodString;
    appointments: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        scheduled_at: z.ZodString;
        status: z.ZodString;
        reason: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        notes: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, z.core.$strip>>;
    tasks: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        title: z.ZodString;
        status: z.ZodString;
        priority: z.ZodString;
        due_at: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, z.core.$strip>>;
    currentBed: z.ZodOptional<z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        bed_number: z.ZodString;
        ward_id: z.ZodString;
        status: z.ZodString;
    }, z.core.$strip>>>;
}, z.core.$strip>;
declare const mobilePatientDetailResponseSchema: z.ZodObject<{
    data: z.ZodObject<{
        id: z.ZodString;
        tenant_id: z.ZodString;
        first_name: z.ZodString;
        last_name: z.ZodString;
        date_of_birth: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        phone: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        email: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        address: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        emergency_contact_name: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        emergency_contact_phone: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        blood_group: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        allergies: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        created_at: z.ZodString;
        updated_at: z.ZodString;
        appointments: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            scheduled_at: z.ZodString;
            status: z.ZodString;
            reason: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            notes: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        }, z.core.$strip>>;
        tasks: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            title: z.ZodString;
            status: z.ZodString;
            priority: z.ZodString;
            due_at: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        }, z.core.$strip>>;
        currentBed: z.ZodOptional<z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            bed_number: z.ZodString;
            ward_id: z.ZodString;
            status: z.ZodString;
        }, z.core.$strip>>>;
    }, z.core.$strip>;
}, z.core.$strip>;
declare const mobileWardSummarySchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    beds: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        bed_number: z.ZodString;
        status: z.ZodString;
        ward_id: z.ZodString;
        patient_id: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        updated_at: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    occupied: z.ZodNumber;
    available: z.ZodNumber;
}, z.core.$strip>;
declare const mobileWardsListResponseSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        beds: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            bed_number: z.ZodString;
            status: z.ZodString;
            ward_id: z.ZodString;
            patient_id: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            updated_at: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>;
        occupied: z.ZodNumber;
        available: z.ZodNumber;
    }, z.core.$strip>>;
    totalBeds: z.ZodNumber;
    occupiedBeds: z.ZodNumber;
    availableBeds: z.ZodNumber;
}, z.core.$strip>;
declare const mobileAlertSchema: z.ZodObject<{
    id: z.ZodString;
    type: z.ZodString;
    severity: z.ZodString;
    title: z.ZodString;
    description: z.ZodString;
    createdAt: z.ZodString;
    entityId: z.ZodString;
    entityType: z.ZodString;
}, z.core.$strip>;
declare const mobileAlertsListResponseSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        type: z.ZodString;
        severity: z.ZodString;
        title: z.ZodString;
        description: z.ZodString;
        createdAt: z.ZodString;
        entityId: z.ZodString;
        entityType: z.ZodString;
    }, z.core.$strip>>;
    total: z.ZodNumber;
}, z.core.$strip>;
declare const mobileScanLookupResponseSchema: z.ZodObject<{
    data: z.ZodObject<{
        patient: z.ZodObject<{
            id: z.ZodString;
            first_name: z.ZodString;
            last_name: z.ZodString;
            date_of_birth: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            blood_group: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            allergies: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            phone: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        }, z.core.$strip>;
        currentBed: z.ZodOptional<z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            bed_number: z.ZodString;
            ward_id: z.ZodString;
        }, z.core.$strip>>>;
    }, z.core.$strip>;
}, z.core.$strip>;
declare const mobileScheduleTimelineEventSchema: z.ZodObject<{
    id: z.ZodString;
    kind: z.ZodEnum<{
        appointment: "appointment";
        task: "task";
    }>;
    tenant_id: z.ZodString;
    starts_at: z.ZodString;
    ends_at: z.ZodString;
    status: z.ZodString;
    title: z.ZodString;
    notes: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    patient_id: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    provider_id: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    assignee_id: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, z.core.$strip>;
declare const mobileScheduleEventsListResponseSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        kind: z.ZodEnum<{
            appointment: "appointment";
            task: "task";
        }>;
        tenant_id: z.ZodString;
        starts_at: z.ZodString;
        ends_at: z.ZodString;
        status: z.ZodString;
        title: z.ZodString;
        notes: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        patient_id: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        provider_id: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        assignee_id: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, z.core.$strip>>;
    total: z.ZodNumber;
    from: z.ZodString;
    to: z.ZodString;
    limit: z.ZodNumber;
    offset: z.ZodNumber;
}, z.core.$strip>;
declare const mobileScheduleEventSchema: z.ZodObject<{
    id: z.ZodString;
    tenant_id: z.ZodString;
    patient_id: z.ZodString;
    provider_id: z.ZodString;
    scheduled_at: z.ZodString;
    duration_minutes: z.ZodNumber;
    status: z.ZodEnum<{
        scheduled: "scheduled";
        confirmed: "confirmed";
        completed: "completed";
        cancelled: "cancelled";
        no_show: "no_show";
    }>;
    notes: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    reason: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    created_at: z.ZodString;
    updated_at: z.ZodString;
    ends_at: z.ZodString;
}, z.core.$strip>;
declare const mobileScheduleEventResponseSchema: z.ZodObject<{
    data: z.ZodObject<{
        id: z.ZodString;
        tenant_id: z.ZodString;
        patient_id: z.ZodString;
        provider_id: z.ZodString;
        scheduled_at: z.ZodString;
        duration_minutes: z.ZodNumber;
        status: z.ZodEnum<{
            scheduled: "scheduled";
            confirmed: "confirmed";
            completed: "completed";
            cancelled: "cancelled";
            no_show: "no_show";
        }>;
        notes: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        reason: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        created_at: z.ZodString;
        updated_at: z.ZodString;
        ends_at: z.ZodString;
    }, z.core.$strip>;
}, z.core.$strip>;
export declare const mobileAppRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: object;
    meta: object;
    errorShape: import("@trpc/server").TRPCDefaultErrorShape;
    transformer: false;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    mobile: import("@trpc/server").TRPCBuiltRouter<{
        ctx: object;
        meta: object;
        errorShape: import("@trpc/server").TRPCDefaultErrorShape;
        transformer: false;
    }, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
        tasks: import("@trpc/server").TRPCBuiltRouter<{
            ctx: object;
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
            transformer: false;
        }, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
            list: import("@trpc/server").TRPCQueryProcedure<{
                input: {
                    status?: ("completed" | "cancelled" | "pending" | "in_progress")[] | undefined;
                    priority?: ("low" | "medium" | "high" | "urgent")[] | undefined;
                    limit?: number | undefined;
                    offset?: number | undefined;
                };
                output: {
                    data: {
                        id: string;
                        tenant_id: string;
                        assigned_to: string;
                        created_by: string;
                        title: string;
                        priority: "low" | "medium" | "high" | "urgent";
                        status: "completed" | "cancelled" | "pending" | "in_progress";
                        created_at: string;
                        updated_at: string;
                        description?: string | null | undefined;
                        due_at?: string | null | undefined;
                        completed_at?: string | null | undefined;
                    }[];
                    total: number;
                    offset: number;
                    limit: number;
                };
                meta: object;
            }>;
            get: import("@trpc/server").TRPCQueryProcedure<{
                input: {
                    id: string;
                };
                output: {
                    data: {
                        id: string;
                        tenant_id: string;
                        assigned_to: string;
                        created_by: string;
                        title: string;
                        priority: "low" | "medium" | "high" | "urgent";
                        status: "completed" | "cancelled" | "pending" | "in_progress";
                        created_at: string;
                        updated_at: string;
                        description?: string | null | undefined;
                        due_at?: string | null | undefined;
                        completed_at?: string | null | undefined;
                    };
                };
                meta: object;
            }>;
            update: import("@trpc/server").TRPCMutationProcedure<{
                input: {
                    id: string;
                    status?: "completed" | "cancelled" | "pending" | "in_progress" | undefined;
                    priority?: "low" | "medium" | "high" | "urgent" | undefined;
                };
                output: {
                    data: {
                        id: string;
                        tenant_id: string;
                        assigned_to: string;
                        created_by: string;
                        title: string;
                        priority: "low" | "medium" | "high" | "urgent";
                        status: "completed" | "cancelled" | "pending" | "in_progress";
                        created_at: string;
                        updated_at: string;
                        description?: string | null | undefined;
                        due_at?: string | null | undefined;
                        completed_at?: string | null | undefined;
                    };
                };
                meta: object;
            }>;
        }>>;
        patients: import("@trpc/server").TRPCBuiltRouter<{
            ctx: object;
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
            transformer: false;
        }, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
            list: import("@trpc/server").TRPCQueryProcedure<{
                input: {
                    ward_id?: string | undefined;
                    status?: string | undefined;
                    limit?: number | undefined;
                    offset?: number | undefined;
                };
                output: {
                    data: {
                        id: string;
                        first_name: string;
                        last_name: string;
                        created_at: string;
                        date_of_birth?: string | null | undefined;
                        phone?: string | null | undefined;
                        blood_group?: string | null | undefined;
                        allergies?: string | null | undefined;
                    }[];
                    total: number;
                    offset: number;
                    limit: number;
                };
                meta: object;
            }>;
            get: import("@trpc/server").TRPCQueryProcedure<{
                input: {
                    id: string;
                };
                output: {
                    data: {
                        id: string;
                        tenant_id: string;
                        first_name: string;
                        last_name: string;
                        created_at: string;
                        updated_at: string;
                        appointments: {
                            id: string;
                            scheduled_at: string;
                            status: string;
                            reason?: string | null | undefined;
                            notes?: string | null | undefined;
                        }[];
                        tasks: {
                            id: string;
                            title: string;
                            status: string;
                            priority: string;
                            due_at?: string | null | undefined;
                        }[];
                        date_of_birth?: string | null | undefined;
                        phone?: string | null | undefined;
                        email?: string | null | undefined;
                        address?: string | null | undefined;
                        emergency_contact_name?: string | null | undefined;
                        emergency_contact_phone?: string | null | undefined;
                        blood_group?: string | null | undefined;
                        allergies?: string | null | undefined;
                        currentBed?: {
                            id: string;
                            bed_number: string;
                            ward_id: string;
                            status: string;
                        } | null | undefined;
                    };
                };
                meta: object;
            }>;
            create: import("@trpc/server").TRPCMutationProcedure<{
                input: {
                    first_name: string;
                    last_name: string;
                    gender: "unknown" | "male" | "female" | "other";
                    phone: string;
                    date_of_birth?: string | undefined;
                    email?: string | undefined;
                    address?: string | undefined;
                    emergency_contact_name?: string | undefined;
                    emergency_contact_phone?: string | undefined;
                    blood_group?: string | undefined;
                    allergies?: string | string[] | undefined;
                };
                output: {
                    data: {
                        id: string;
                        first_name: string;
                        last_name: string;
                        gender: string;
                        phone: string;
                        created_at: string;
                        updated_at: string;
                        date_of_birth?: string | null | undefined;
                        email?: string | null | undefined;
                        address?: string | null | undefined;
                        emergency_contact_name?: string | null | undefined;
                        emergency_contact_phone?: string | null | undefined;
                        blood_group?: string | null | undefined;
                        allergies?: string | string[] | null | undefined;
                    };
                };
                meta: object;
            }>;
        }>>;
        wards: import("@trpc/server").TRPCBuiltRouter<{
            ctx: object;
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
            transformer: false;
        }, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
            list: import("@trpc/server").TRPCQueryProcedure<{
                input: Record<string, never>;
                output: {
                    data: {
                        id: string;
                        name: string;
                        beds: {
                            id: string;
                            bed_number: string;
                            status: string;
                            ward_id: string;
                            patient_id?: string | null | undefined;
                            updated_at?: string | undefined;
                        }[];
                        occupied: number;
                        available: number;
                    }[];
                    totalBeds: number;
                    occupiedBeds: number;
                    availableBeds: number;
                };
                meta: object;
            }>;
        }>>;
        alerts: import("@trpc/server").TRPCBuiltRouter<{
            ctx: object;
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
            transformer: false;
        }, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
            list: import("@trpc/server").TRPCQueryProcedure<{
                input: {
                    limit?: number | undefined;
                };
                output: {
                    data: {
                        id: string;
                        type: string;
                        severity: string;
                        title: string;
                        description: string;
                        createdAt: string;
                        entityId: string;
                        entityType: string;
                    }[];
                    total: number;
                };
                meta: object;
            }>;
        }>>;
        scan: import("@trpc/server").TRPCBuiltRouter<{
            ctx: object;
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
            transformer: false;
        }, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
            lookup: import("@trpc/server").TRPCMutationProcedure<{
                input: {
                    barcode: string;
                };
                output: {
                    data: {
                        patient: {
                            id: string;
                            first_name: string;
                            last_name: string;
                            date_of_birth?: string | null | undefined;
                            blood_group?: string | null | undefined;
                            allergies?: string | null | undefined;
                            phone?: string | null | undefined;
                        };
                        currentBed?: {
                            id: string;
                            bed_number: string;
                            ward_id: string;
                        } | null | undefined;
                    };
                };
                meta: object;
            }>;
        }>>;
        schedule: import("@trpc/server").TRPCBuiltRouter<{
            ctx: object;
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
            transformer: false;
        }, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
            events: import("@trpc/server").TRPCBuiltRouter<{
                ctx: object;
                meta: object;
                errorShape: import("@trpc/server").TRPCDefaultErrorShape;
                transformer: false;
            }, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
                list: import("@trpc/server").TRPCQueryProcedure<{
                    input: {
                        from?: string | undefined;
                        to?: string | undefined;
                        provider_id?: string | undefined;
                        patient_id?: string | undefined;
                        status?: ("scheduled" | "confirmed" | "completed" | "cancelled" | "no_show")[] | undefined;
                        include_tasks?: boolean | undefined;
                        limit?: number | undefined;
                        offset?: number | undefined;
                    };
                    output: {
                        data: {
                            id: string;
                            kind: "appointment" | "task";
                            tenant_id: string;
                            starts_at: string;
                            ends_at: string;
                            status: string;
                            title: string;
                            notes?: string | null | undefined;
                            patient_id?: string | null | undefined;
                            provider_id?: string | null | undefined;
                            assignee_id?: string | null | undefined;
                        }[];
                        total: number;
                        from: string;
                        to: string;
                        limit: number;
                        offset: number;
                    };
                    meta: object;
                }>;
                create: import("@trpc/server").TRPCMutationProcedure<{
                    input: {
                        provider_id: string;
                        scheduled_at: string;
                        duration_minutes: number;
                        patient_id?: string | undefined;
                        notes?: string | undefined;
                        reason?: string | undefined;
                        status?: "scheduled" | "confirmed" | undefined;
                    };
                    output: {
                        data: {
                            id: string;
                            tenant_id: string;
                            patient_id: string;
                            provider_id: string;
                            scheduled_at: string;
                            duration_minutes: number;
                            status: "scheduled" | "confirmed" | "completed" | "cancelled" | "no_show";
                            created_at: string;
                            updated_at: string;
                            ends_at: string;
                            notes?: string | null | undefined;
                            reason?: string | null | undefined;
                        };
                    };
                    meta: object;
                }>;
                update: import("@trpc/server").TRPCMutationProcedure<{
                    input: {
                        id: string;
                        scheduled_at?: string | undefined;
                        duration_minutes?: number | undefined;
                        status?: "scheduled" | "confirmed" | "completed" | "cancelled" | "no_show" | undefined;
                        notes?: string | undefined;
                        reason?: string | undefined;
                    };
                    output: {
                        data: {
                            id: string;
                            tenant_id: string;
                            patient_id: string;
                            provider_id: string;
                            scheduled_at: string;
                            duration_minutes: number;
                            status: "scheduled" | "confirmed" | "completed" | "cancelled" | "no_show";
                            created_at: string;
                            updated_at: string;
                            ends_at: string;
                            notes?: string | null | undefined;
                            reason?: string | null | undefined;
                        };
                    };
                    meta: object;
                }>;
                setStatus: import("@trpc/server").TRPCMutationProcedure<{
                    input: {
                        id: string;
                        status: "scheduled" | "confirmed" | "completed" | "cancelled" | "no_show";
                    };
                    output: {
                        data: {
                            id: string;
                            tenant_id: string;
                            patient_id: string;
                            provider_id: string;
                            scheduled_at: string;
                            duration_minutes: number;
                            status: "scheduled" | "confirmed" | "completed" | "cancelled" | "no_show";
                            created_at: string;
                            updated_at: string;
                            ends_at: string;
                            notes?: string | null | undefined;
                            reason?: string | null | undefined;
                        };
                    };
                    meta: object;
                }>;
            }>>;
        }>>;
        push: import("@trpc/server").TRPCBuiltRouter<{
            ctx: object;
            meta: object;
            errorShape: import("@trpc/server").TRPCDefaultErrorShape;
            transformer: false;
        }, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
            register: import("@trpc/server").TRPCMutationProcedure<{
                input: {
                    token: string;
                    platform: "ios" | "android" | "web";
                    device_info?: Record<string, string> | undefined;
                };
                output: {
                    success: boolean;
                };
                meta: object;
            }>;
            unregister: import("@trpc/server").TRPCMutationProcedure<{
                input: {
                    token: string;
                };
                output: {
                    success: boolean;
                };
                meta: object;
            }>;
        }>>;
    }>>;
}>>;
export type MobileAppRouter = typeof mobileAppRouter;
export type MobileTask = z.infer<typeof mobileTaskSchema>;
export type MobileTaskListResponse = z.infer<typeof mobileTaskListResponseSchema>;
export type MobileTaskResponse = z.infer<typeof mobileTaskResponseSchema>;
export type MobilePatientSummary = z.infer<typeof mobilePatientSummarySchema>;
export type MobilePatientListResponse = z.infer<typeof mobilePatientListResponseSchema>;
export type MobilePatientDetail = z.infer<typeof mobilePatientDetailSchema>;
export type MobilePatientDetailResponse = z.infer<typeof mobilePatientDetailResponseSchema>;
export type MobileWardSummary = z.infer<typeof mobileWardSummarySchema>;
export type MobileWardsListResponse = z.infer<typeof mobileWardsListResponseSchema>;
export type MobileAlert = z.infer<typeof mobileAlertSchema>;
export type MobileAlertsListResponse = z.infer<typeof mobileAlertsListResponseSchema>;
export type MobileScanResult = z.infer<typeof mobileScanLookupResponseSchema>['data'];
export type MobileScheduleTimelineEvent = z.infer<typeof mobileScheduleTimelineEventSchema>;
export type MobileScheduleEventsListResponse = z.infer<typeof mobileScheduleEventsListResponseSchema>;
export type MobileScheduleEvent = z.infer<typeof mobileScheduleEventSchema>;
export type MobileScheduleEventResponse = z.infer<typeof mobileScheduleEventResponseSchema>;
export {};

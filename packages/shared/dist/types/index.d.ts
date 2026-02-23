/**
 * Core tenant entity
 */
export interface Tenant {
    id: string;
    name: string;
    slug: string;
    created_at: string;
    updated_at: string;
}
/**
 * User roles in the system
 */
export type UserRole = 'admin' | 'provider' | 'staff' | 'patient';
/**
 * Core user entity
 */
export interface User {
    id: string;
    email: string;
    tenant_id: string;
    role: UserRole;
    created_at: string;
}
/**
 * Patient profile
 */
export interface Patient {
    id: string;
    tenant_id: string;
    user_id: string;
    first_name: string;
    last_name: string;
    date_of_birth?: string;
    phone?: string;
    email?: string;
    address?: string;
    emergency_contact_name?: string;
    emergency_contact_phone?: string;
    blood_group?: string;
    allergies?: string;
    created_at: string;
    updated_at: string;
}
/**
 * Appointment status
 */
export type AppointmentStatus = 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
/**
 * Appointment entity
 */
export interface Appointment {
    id: string;
    tenant_id: string;
    patient_id: string;
    provider_id: string;
    scheduled_at: string;
    duration_minutes: number;
    status: AppointmentStatus;
    notes?: string;
    reason?: string;
    created_at: string;
    updated_at: string;
}
/**
 * Department in a hospital
 */
export interface Department {
    id: string;
    tenant_id: string;
    name: string;
    code: string;
    description?: string;
    created_at: string;
    updated_at: string;
}
/**
 * Staff member profile
 */
export interface Staff {
    id: string;
    tenant_id: string;
    user_id: string;
    department_id?: string;
    first_name: string;
    last_name: string;
    employee_id?: string;
    designation?: string;
    phone?: string;
    joined_at?: string;
    created_at: string;
    updated_at: string;
}
/**
 * Bed/room allocation
 */
export interface Bed {
    id: string;
    tenant_id: string;
    ward_id: string;
    bed_number: string;
    status: 'available' | 'occupied' | 'maintenance' | 'reserved';
    patient_id?: string;
    created_at: string;
    updated_at: string;
}
/**
 * Task for staff
 */
export interface Task {
    id: string;
    tenant_id: string;
    assigned_to: string;
    created_by: string;
    title: string;
    description?: string;
    priority: 'low' | 'medium' | 'high' | 'urgent';
    status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
    due_at?: string;
    completed_at?: string;
    created_at: string;
    updated_at: string;
}
/**
 * API Response wrapper
 */
export interface ApiResponse<T> {
    data: T | null;
    error: {
        code: string;
        message: string;
        details?: Record<string, unknown>;
    } | null;
}
/**
 * Pagination params
 */
export interface PaginationParams {
    page: number;
    limit: number;
}
/**
 * Paginated response
 */
export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

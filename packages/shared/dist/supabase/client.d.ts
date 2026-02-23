import { SupabaseClient } from '@supabase/supabase-js';
import type { Tenant, User, Patient, Appointment, Department, Staff, Bed, Task } from '../types/index.js';
/**
 * Database schema definition for type-safe Supabase client
 */
export interface Database {
    public: {
        Tables: {
            tenants: {
                Row: Tenant;
                Insert: Omit<Tenant, 'id' | 'created_at' | 'updated_at'>;
                Update: Partial<Omit<Tenant, 'id' | 'created_at'>>;
            };
            users: {
                Row: User;
                Insert: Omit<User, 'created_at'>;
                Update: Partial<Omit<User, 'id' | 'created_at'>>;
            };
            patients: {
                Row: Patient;
                Insert: Omit<Patient, 'id' | 'created_at' | 'updated_at'>;
                Update: Partial<Omit<Patient, 'id' | 'created_at'>>;
            };
            appointments: {
                Row: Appointment;
                Insert: Omit<Appointment, 'id' | 'created_at' | 'updated_at'>;
                Update: Partial<Omit<Appointment, 'id' | 'created_at'>>;
            };
            departments: {
                Row: Department;
                Insert: Omit<Department, 'id' | 'created_at' | 'updated_at'>;
                Update: Partial<Omit<Department, 'id' | 'created_at'>>;
            };
            staff: {
                Row: Staff;
                Insert: Omit<Staff, 'id' | 'created_at' | 'updated_at'>;
                Update: Partial<Omit<Staff, 'id' | 'created_at'>>;
            };
            beds: {
                Row: Bed;
                Insert: Omit<Bed, 'id' | 'created_at' | 'updated_at'>;
                Update: Partial<Omit<Bed, 'id' | 'created_at'>>;
            };
            tasks: {
                Row: Task;
                Insert: Omit<Task, 'id' | 'created_at' | 'updated_at'>;
                Update: Partial<Omit<Task, 'id' | 'created_at'>>;
            };
        };
        Views: {
            [_ in string]: never;
        };
        Functions: {
            [_ in string]: never;
        };
        Enums: {
            [_ in string]: never;
        };
    };
}
/**
 * Typed Supabase client
 */
export type TypedSupabaseClient = SupabaseClient<Database>;
/**
 * Create a typed Supabase client
 */
export declare function createSupabaseClient(supabaseUrl: string, supabaseKey: string, options?: {
    auth?: {
        persistSession?: boolean;
        autoRefreshToken?: boolean;
    };
}): TypedSupabaseClient;
/**
 * Get the current user with tenant context
 */
export declare function getCurrentUser(client: TypedSupabaseClient): Promise<{
    user: null;
    error: import("@supabase/supabase-js").AuthError | null;
} | {
    user: null;
    error: import("@supabase/supabase-js").PostgrestError | null;
}>;
/**
 * Get tenant-scoped query builder
 */
export declare function withTenant<T extends {
    tenant_id: string;
}>(query: any, tenantId: string): any;

import { describe, it, expect } from 'vitest';
import { createTenantSchema, createPatientSchema, createAppointmentSchema, createTaskSchema, loginSchema, registerSchema, } from './index.js';
describe('createTenantSchema', () => {
    it('should validate a valid tenant', () => {
        const validTenant = {
            name: 'Test Hospital',
            slug: 'test-hospital',
        };
        const result = createTenantSchema.safeParse(validTenant);
        expect(result.success).toBe(true);
    });
    it('should reject empty name', () => {
        const invalidTenant = {
            name: '',
            slug: 'test-hospital',
        };
        const result = createTenantSchema.safeParse(invalidTenant);
        expect(result.success).toBe(false);
    });
    it('should reject invalid slug format', () => {
        const invalidTenant = {
            name: 'Test Hospital',
            slug: 'Test Hospital 123!', // Invalid: spaces and special chars
        };
        const result = createTenantSchema.safeParse(invalidTenant);
        expect(result.success).toBe(false);
    });
    it('should accept valid slug with hyphens and numbers', () => {
        const validTenant = {
            name: 'Test Hospital',
            slug: 'test-hospital-123',
        };
        const result = createTenantSchema.safeParse(validTenant);
        expect(result.success).toBe(true);
    });
});
describe('createPatientSchema', () => {
    it('should validate a valid patient with required fields', () => {
        const validPatient = {
            first_name: 'John',
            last_name: 'Doe',
        };
        const result = createPatientSchema.safeParse(validPatient);
        expect(result.success).toBe(true);
    });
    it('should validate a patient with all optional fields', () => {
        const validPatient = {
            first_name: 'John',
            last_name: 'Doe',
            date_of_birth: '1990-01-01T00:00:00Z',
            phone: '+91-9876543210',
            email: 'john.doe@example.com',
            address: '123 Main St, City',
            emergency_contact_name: 'Jane Doe',
            emergency_contact_phone: '+91-9876543211',
            blood_group: 'O+',
            allergies: 'None',
        };
        const result = createPatientSchema.safeParse(validPatient);
        expect(result.success).toBe(true);
    });
    it('should reject invalid email', () => {
        const invalidPatient = {
            first_name: 'John',
            last_name: 'Doe',
            email: 'invalid-email',
        };
        const result = createPatientSchema.safeParse(invalidPatient);
        expect(result.success).toBe(false);
    });
    it('should reject empty first name', () => {
        const invalidPatient = {
            first_name: '',
            last_name: 'Doe',
        };
        const result = createPatientSchema.safeParse(invalidPatient);
        expect(result.success).toBe(false);
    });
});
describe('createAppointmentSchema', () => {
    it('should validate a valid appointment', () => {
        const validAppointment = {
            patient_id: '550e8400-e29b-41d4-a716-446655440000',
            provider_id: '550e8400-e29b-41d4-a716-446655440001',
            scheduled_at: '2024-12-01T10:00:00Z',
            duration_minutes: 30,
            notes: 'Regular checkup',
        };
        const result = createAppointmentSchema.safeParse(validAppointment);
        expect(result.success).toBe(true);
    });
    it('should reject duration less than 5 minutes', () => {
        const invalidAppointment = {
            patient_id: '550e8400-e29b-41d4-a716-446655440000',
            provider_id: '550e8400-e29b-41d4-a716-446655440001',
            scheduled_at: '2024-12-01T10:00:00Z',
            duration_minutes: 3,
        };
        const result = createAppointmentSchema.safeParse(invalidAppointment);
        expect(result.success).toBe(false);
    });
    it('should reject duration more than 480 minutes', () => {
        const invalidAppointment = {
            patient_id: '550e8400-e29b-41d4-a716-446655440000',
            provider_id: '550e8400-e29b-41d4-a716-446655440001',
            scheduled_at: '2024-12-01T10:00:00Z',
            duration_minutes: 500,
        };
        const result = createAppointmentSchema.safeParse(invalidAppointment);
        expect(result.success).toBe(false);
    });
});
describe('createTaskSchema', () => {
    it('should validate a valid task', () => {
        const validTask = {
            assigned_to: '550e8400-e29b-41d4-a716-446655440000',
            title: 'Review patient records',
            description: 'Review and update patient records for discharge',
            priority: 'high',
            due_at: '2024-12-01T17:00:00Z',
        };
        const result = createTaskSchema.safeParse(validTask);
        expect(result.success).toBe(true);
    });
    it('should accept all valid priority values', () => {
        const priorities = ['low', 'medium', 'high', 'urgent'];
        priorities.forEach((priority) => {
            const task = {
                assigned_to: '550e8400-e29b-41d4-a716-446655440000',
                title: 'Test task',
                priority,
            };
            const result = createTaskSchema.safeParse(task);
            expect(result.success).toBe(true);
        });
    });
    it('should reject invalid priority', () => {
        const invalidTask = {
            assigned_to: '550e8400-e29b-41d4-a716-446655440000',
            title: 'Test task',
            priority: 'critical', // Invalid priority
        };
        const result = createTaskSchema.safeParse(invalidTask);
        expect(result.success).toBe(false);
    });
});
describe('loginSchema', () => {
    it('should validate valid login credentials', () => {
        const validLogin = {
            email: 'user@example.com',
            password: 'password123',
        };
        const result = loginSchema.safeParse(validLogin);
        expect(result.success).toBe(true);
    });
    it('should reject invalid email', () => {
        const invalidLogin = {
            email: 'not-an-email',
            password: 'password123',
        };
        const result = loginSchema.safeParse(invalidLogin);
        expect(result.success).toBe(false);
    });
    it('should reject short password', () => {
        const invalidLogin = {
            email: 'user@example.com',
            password: 'short',
        };
        const result = loginSchema.safeParse(invalidLogin);
        expect(result.success).toBe(false);
    });
});
describe('registerSchema', () => {
    it('should validate valid registration data', () => {
        const validRegistration = {
            email: 'user@example.com',
            password: 'securepassword123',
            first_name: 'John',
            last_name: 'Doe',
            tenant_id: '550e8400-e29b-41d4-a716-446655440000',
            role: 'staff',
        };
        const result = registerSchema.safeParse(validRegistration);
        expect(result.success).toBe(true);
    });
    it('should accept all valid roles', () => {
        const roles = ['admin', 'provider', 'staff', 'patient'];
        roles.forEach((role) => {
            const registration = {
                email: 'user@example.com',
                password: 'securepassword123',
                first_name: 'John',
                last_name: 'Doe',
                tenant_id: '550e8400-e29b-41d4-a716-446655440000',
                role,
            };
            const result = registerSchema.safeParse(registration);
            expect(result.success).toBe(true);
        });
    });
    it('should reject invalid role', () => {
        const invalidRegistration = {
            email: 'user@example.com',
            password: 'securepassword123',
            first_name: 'John',
            last_name: 'Doe',
            tenant_id: '550e8400-e29b-41d4-a716-446655440000',
            role: 'superadmin', // Invalid role
        };
        const result = registerSchema.safeParse(invalidRegistration);
        expect(result.success).toBe(false);
    });
    it('should reject password longer than 100 characters', () => {
        const invalidRegistration = {
            email: 'user@example.com',
            password: 'a'.repeat(101),
            first_name: 'John',
            last_name: 'Doe',
            tenant_id: '550e8400-e29b-41d4-a716-446655440000',
            role: 'staff',
        };
        const result = registerSchema.safeParse(invalidRegistration);
        expect(result.success).toBe(false);
    });
});

import { z } from 'zod';

/**
 * Tenant validation schemas
 */
export const tenantSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(255),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
});

export const createTenantSchema = z.object({
  name: z.string().min(1).max(255),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
});

/**
 * Patient validation schemas
 */
export const createPatientSchema = z.object({
  first_name: z.string().min(1).max(100),
  last_name: z.string().min(1).max(100),
  date_of_birth: z.string().datetime().optional(),
  phone: z.string().max(20).optional(),
  email: z.string().email().optional(),
  address: z.string().max(500).optional(),
  emergency_contact_name: z.string().max(100).optional(),
  emergency_contact_phone: z.string().max(20).optional(),
  blood_group: z.string().max(10).optional(),
  allergies: z.string().max(1000).optional(),
});

export const updatePatientSchema = createPatientSchema.partial();

/**
 * Appointment validation schemas
 */
export const appointmentStatusSchema = z.enum([
  'scheduled',
  'confirmed',
  'completed',
  'cancelled',
  'no_show',
]);

export const createAppointmentSchema = z.object({
  patient_id: z.string().uuid(),
  provider_id: z.string().uuid(),
  scheduled_at: z.string().datetime(),
  duration_minutes: z.number().min(5).max(480),
  notes: z.string().max(2000).optional(),
  reason: z.string().max(500).optional(),
});

export const updateAppointmentSchema = z.object({
  scheduled_at: z.string().datetime().optional(),
  duration_minutes: z.number().min(5).max(480).optional(),
  status: appointmentStatusSchema.optional(),
  notes: z.string().max(2000).optional(),
});

const scheduleStatusFilterSchema = z.preprocess(
  (value) => {
    if (typeof value !== 'string') return value;

    return value
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean);
  },
  z.array(appointmentStatusSchema).optional()
);

export const scheduleQuerySchema = z
  .object({
    from: z.string().datetime(),
    to: z.string().datetime(),
    provider_id: z.string().uuid().optional(),
    patient_id: z.string().uuid().optional(),
    status: scheduleStatusFilterSchema,
    limit: z.coerce.number().int().min(1).max(200).default(50),
    offset: z.coerce.number().int().min(0).default(0),
  })
  .superRefine((value, ctx) => {
    const fromTs = Date.parse(value.from);
    const toTs = Date.parse(value.to);

    if (Number.isNaN(fromTs)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['from'],
        message: 'Invalid from datetime',
      });
    }

    if (Number.isNaN(toTs)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['to'],
        message: 'Invalid to datetime',
      });
    }

    if (!Number.isNaN(fromTs) && !Number.isNaN(toTs) && toTs <= fromTs) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['to'],
        message: '`to` must be later than `from`',
      });
    }
  });

export const createScheduleAppointmentSchema = createAppointmentSchema.extend({
  status: z.enum(['scheduled', 'confirmed']).default('scheduled'),
});

/**
 * Task validation schemas
 */
export const createTaskSchema = z.object({
  assigned_to: z.string().uuid(),
  title: z.string().min(1).max(255),
  description: z.string().max(2000).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  due_at: z.string().datetime().optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().max(2000).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  status: z.enum(['pending', 'in_progress', 'completed', 'cancelled']).optional(),
  due_at: z.string().datetime().optional(),
});

/**
 * Auth validation schemas
 */
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100),
  first_name: z.string().min(1).max(100),
  last_name: z.string().min(1).max(100),
  tenant_id: z.string().uuid(),
  role: z.enum(['admin', 'provider', 'staff', 'patient']),
});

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

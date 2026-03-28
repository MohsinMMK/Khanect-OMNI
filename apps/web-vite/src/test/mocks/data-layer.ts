import type { 
  Patient, 
  StaffMember, 
  Appointment,
  ScheduleWindow,
  PatientStatus,
  StaffRole,
  AppointmentStatus,
} from '@khanect/data-layer'

/**
 * Mock data factories for @khanect/data-layer entities.
 * 
 * These factories create type-safe mock data matching Valibot schemas.
 * Use them to generate consistent test data with sensible defaults.
 * 
 * @example
 * const patient = createMockPatient({ name: 'John Doe' })
 * const patients = Array.from({ length: 5 }, () => createMockPatient())
 */

// UUID generator for tests
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

interface MockPatientOverrides {
  id?: string
  tenantId?: string
  name?: string
  email?: string | null
  phone?: string | null
  dateOfBirth?: string | null
  gender?: 'male' | 'female' | 'other' | null
  status?: PatientStatus
  createdAt?: string
  updatedAt?: string
}

export function createMockPatient(overrides: MockPatientOverrides = {}): Patient {
  const now = new Date().toISOString()
  return {
    id: overrides.id ?? generateUUID(),
    tenantId: overrides.tenantId ?? generateUUID(),
    name: overrides.name ?? 'Test Patient',
    email: overrides.email ?? 'patient@example.com',
    phone: overrides.phone ?? '+91-98765-43210',
    dateOfBirth: overrides.dateOfBirth ?? '1990-01-01',
    gender: overrides.gender ?? 'male',
    status: overrides.status ?? 'active',
    createdAt: overrides.createdAt ?? now,
    updatedAt: overrides.updatedAt ?? now,
  }
}

interface MockStaffMemberOverrides {
  id?: string
  tenantId?: string
  userId?: string
  name?: string
  email?: string
  role?: StaffRole
  department?: string | null
  phone?: string | null
  isActive?: boolean
  createdAt?: string
  updatedAt?: string
}

export function createMockStaffMember(overrides: MockStaffMemberOverrides = {}): StaffMember {
  const now = new Date().toISOString()
  return {
    id: overrides.id ?? generateUUID(),
    tenantId: overrides.tenantId ?? generateUUID(),
    userId: overrides.userId ?? generateUUID(),
    name: overrides.name ?? 'Test Staff',
    email: overrides.email ?? 'staff@example.com',
    role: overrides.role ?? 'provider',
    department: overrides.department ?? 'General',
    phone: overrides.phone ?? '+91-98765-43211',
    isActive: overrides.isActive ?? true,
    createdAt: overrides.createdAt ?? now,
    updatedAt: overrides.updatedAt ?? now,
  }
}

interface MockAppointmentOverrides {
  id?: string
  tenantId?: string
  patientId?: string
  providerId?: string
  scheduledAt?: string
  durationMinutes?: number
  status?: AppointmentStatus
  type?: string
  notes?: string | null
  createdAt?: string
  updatedAt?: string
}

export function createMockAppointment(overrides: MockAppointmentOverrides = {}): Appointment {
  const now = new Date().toISOString()
  const scheduledAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // Tomorrow
  
  return {
    id: overrides.id ?? generateUUID(),
    tenantId: overrides.tenantId ?? generateUUID(),
    patientId: overrides.patientId ?? generateUUID(),
    providerId: overrides.providerId ?? generateUUID(),
    scheduledAt: overrides.scheduledAt ?? scheduledAt,
    durationMinutes: overrides.durationMinutes ?? 30,
    status: overrides.status ?? 'scheduled',
    type: overrides.type ?? 'consultation',
    notes: overrides.notes ?? null,
    createdAt: overrides.createdAt ?? now,
    updatedAt: overrides.updatedAt ?? now,
  }
}

interface MockScheduleWindowOverrides {
  id?: string
  tenantId?: string
  providerId?: string
  date?: string
  startTime?: string
  endTime?: string
  isAvailable?: boolean
  appointmentId?: string | null
}

export function createMockScheduleWindow(overrides: MockScheduleWindowOverrides = {}): ScheduleWindow {
  const date = new Date().toISOString().split('T')[0]
  
  return {
    id: overrides.id ?? generateUUID(),
    tenantId: overrides.tenantId ?? generateUUID(),
    providerId: overrides.providerId ?? generateUUID(),
    date: overrides.date ?? date,
    startTime: overrides.startTime ?? '09:00',
    endTime: overrides.endTime ?? '10:00',
    isAvailable: overrides.isAvailable ?? true,
    appointmentId: overrides.appointmentId ?? null,
  }
}

/**
 * Pre-built mock data collections for common test scenarios.
 */
export const mockData = {
  patients: {
    single: createMockPatient(),
    list: Array.from({ length: 5 }, (_, i) => 
      createMockPatient({ name: `Patient ${i + 1}`, email: `patient${i + 1}@example.com` })
    ),
  },
  staff: {
    single: createMockStaffMember(),
    list: Array.from({ length: 3 }, (_, i) => 
      createMockStaffMember({ name: `Staff ${i + 1}`, role: i === 0 ? 'admin' : 'provider' })
    ),
  },
  appointments: {
    single: createMockAppointment(),
    list: Array.from({ length: 5 }, (_, i) => 
      createMockAppointment({ 
        scheduledAt: new Date(Date.now() + (i + 1) * 24 * 60 * 60 * 1000).toISOString() 
      })
    ),
  },
  scheduleWindows: {
    single: createMockScheduleWindow(),
    list: Array.from({ length: 8 }, (_, i) => 
      createMockScheduleWindow({ 
        startTime: `${9 + Math.floor(i / 2)}:${i % 2 === 0 ? '00' : '30'}`,
        endTime: `${9 + Math.floor((i + 1) / 2)}:${(i + 1) % 2 === 0 ? '00' : '30'}`,
      })
    ),
  },
}

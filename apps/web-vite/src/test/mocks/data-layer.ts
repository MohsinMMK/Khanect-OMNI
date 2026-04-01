import type {
  Patient,
  PatientDetail,
  StaffMember,
  BillingRecord,
  ComplianceItem,
  TenantSession,
  TenantRecord,
  TenantProfile,
} from "@khanect/data-layer";

/**
 * Mock data factories for @khanect/data-layer entities.
 *
 * These factories create type-safe mock data matching Valibot schemas.
 * Use them to generate consistent test data with sensible defaults.
 *
 * @example
 * const patient = createMockPatient({ first_name: 'John' })
 * const patients = Array.from({ length: 5 }, () => createMockPatient())
 */

// UUID generator for tests
function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

interface MockPatientOverrides {
  id?: string;
  first_name?: string;
  last_name?: string;
  date_of_birth?: string | undefined;
  gender?: string | undefined;
  phone?: string | undefined;
  email?: string | undefined;
  abha_id?: string | undefined;
  created_at?: string;
}

export function createMockPatient(overrides: MockPatientOverrides = {}): Patient {
  const now = new Date().toISOString();
  return {
    id: overrides.id ?? generateUUID(),
    first_name: overrides.first_name ?? "Test",
    last_name: overrides.last_name ?? "Patient",
    date_of_birth: overrides.date_of_birth,
    gender: overrides.gender,
    phone: overrides.phone,
    email: overrides.email,
    abha_id: overrides.abha_id,
    created_at: overrides.created_at ?? now,
  };
}

interface MockPatientDetailOverrides extends MockPatientOverrides {
  address?: string | undefined;
  emergency_contact?: string | undefined;
  emergency_contact_name?: string | undefined;
  emergency_contact_phone?: string | undefined;
  blood_group?: string | undefined;
  allergies?: string | undefined;
  updated_at?: string;
}

export function createMockPatientDetail(overrides: MockPatientDetailOverrides = {}): PatientDetail {
  const patient = createMockPatient(overrides);
  const now = new Date().toISOString();

  return {
    ...patient,
    address: overrides.address,
    emergency_contact: overrides.emergency_contact,
    emergency_contact_name: overrides.emergency_contact_name,
    emergency_contact_phone: overrides.emergency_contact_phone,
    blood_group: overrides.blood_group,
    allergies: overrides.allergies,
    updated_at: overrides.updated_at ?? now,
    appointments: [],
    tasks: [],
    currentBed: null,
  };
}

interface MockStaffMemberOverrides {
  id?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  role?: string;
  role_override?: string | undefined;
  created_at?: string;
}

export function createMockStaffMember(overrides: MockStaffMemberOverrides = {}): StaffMember {
  const now = new Date().toISOString();
  return {
    id: overrides.id ?? generateUUID(),
    first_name: overrides.first_name ?? "Test",
    last_name: overrides.last_name ?? "Staff",
    email: overrides.email ?? "staff@example.com",
    role: overrides.role ?? "provider",
    role_override: overrides.role_override,
    created_at: overrides.created_at ?? now,
  };
}

interface MockBillingRecordOverrides {
  id?: string;
  patientName?: string;
  amount?: number;
  status?: "pending" | "paid" | "overdue" | "cancelled";
  description?: string | undefined;
  createdAt?: string;
}

export function createMockBillingRecord(overrides: MockBillingRecordOverrides = {}): BillingRecord {
  const now = new Date().toISOString();
  return {
    id: overrides.id ?? generateUUID(),
    patientName: overrides.patientName ?? "Test Patient",
    amount: overrides.amount ?? 1000,
    status: overrides.status ?? "pending",
    description: overrides.description,
    createdAt: overrides.createdAt ?? now,
  };
}

interface MockComplianceItemOverrides {
  id?: string;
  category?: string;
  title?: string;
  status?: "compliant" | "non_compliant" | "pending_review";
  lastChecked?: string;
  dueDate?: string;
  description?: string | undefined;
}

export function createMockComplianceItem(
  overrides: MockComplianceItemOverrides = {},
): ComplianceItem {
  const now = new Date().toISOString();
  const future = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
  const nowIso = now.slice(0, 16); // Trim to match ISO format without seconds

  return {
    id: overrides.id ?? generateUUID(),
    category: overrides.category ?? "data_privacy",
    title: overrides.title ?? "DPDP Compliance Check",
    status: overrides.status ?? "compliant",
    lastChecked: overrides.lastChecked ?? nowIso,
    dueDate: overrides.dueDate ?? future,
    description: overrides.description,
  };
}

interface MockTenantRecordOverrides {
  id?: string;
  name?: string;
  slug?: string;
}

export function createMockTenantRecord(overrides: MockTenantRecordOverrides = {}): TenantRecord {
  const name = overrides.name ?? "Test Hospital";
  const slug = overrides.slug ?? name.toLowerCase().replace(/\s+/g, "-");

  return {
    id: overrides.id ?? generateUUID(),
    name,
    slug,
  };
}

interface MockTenantProfileOverrides {
  id?: string;
  fullName?: string | undefined;
  role?: string;
  isSuperAdmin?: boolean;
}

export function createMockTenantProfile(overrides: MockTenantProfileOverrides = {}): TenantProfile {
  return {
    id: overrides.id ?? generateUUID(),
    fullName: overrides.fullName,
    role: overrides.role ?? "admin",
    isSuperAdmin: overrides.isSuperAdmin ?? false,
  };
}

interface MockTenantSessionOverrides {
  tenantId?: string;
  userId?: string;
  tenant?: TenantRecord;
  profile?: TenantProfile;
}

export function createMockTenantSession(overrides: MockTenantSessionOverrides = {}): TenantSession {
  return {
    tenantId: overrides.tenantId ?? generateUUID(),
    userId: overrides.userId ?? generateUUID(),
    tenant: overrides.tenant ?? createMockTenantRecord(),
    profile: overrides.profile ?? createMockTenantProfile(),
  };
}

/**
 * Pre-built mock data collections for common test scenarios.
 */
export const mockData = {
  patients: {
    single: createMockPatient(),
    list: Array.from({ length: 5 }, (_, i) =>
      createMockPatient({
        first_name: `Patient${i + 1}`,
        email: `patient${i + 1}@example.com`,
      }),
    ),
  },
  staff: {
    single: createMockStaffMember(),
    list: Array.from({ length: 3 }, (_, i) =>
      createMockStaffMember({
        first_name: `Staff${i + 1}`,
        role: i === 0 ? "admin" : "provider",
      }),
    ),
  },
  billing: {
    single: createMockBillingRecord(),
    list: Array.from({ length: 5 }, (_, i) =>
      createMockBillingRecord({
        patientName: `Patient ${i + 1}`,
        amount: (i + 1) * 500,
        status: i % 2 === 0 ? "paid" : "pending",
      }),
    ),
  },
  compliance: {
    single: createMockComplianceItem(),
    list: Array.from({ length: 3 }, (_, i) =>
      createMockComplianceItem({
        category: ["data_privacy", "security", "operational"][i],
        status: ["compliant", "compliant", "pending_review"][i] as
          | "compliant"
          | "non_compliant"
          | "pending_review",
      }),
    ),
  },
  tenantSessions: {
    admin: createMockTenantSession({ profile: createMockTenantProfile({ role: "admin" }) }),
    provider: createMockTenantSession({ profile: createMockTenantProfile({ role: "provider" }) }),
    nurse: createMockTenantSession({ profile: createMockTenantProfile({ role: "nurse" }) }),
  },
};

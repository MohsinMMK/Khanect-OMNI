export interface RoleSource {
  role?: string | null
  role_override?: string | null
}

const ADMIN_ROLES = [
  'admin',
  'tenant_admin',
  'super_admin',
  'accounts',
  'it',
  'supervisor',
  'manager',
] as const

const PROVIDER_ROLES = [
  'provider',
  'doctor',
  'medical',
  'nursing',
  'emergency',
  'dietician',
  'clinician',
] as const

const RECEPTIONIST_ROLES = [
  'receptionist',
  'front_desk',
  'frontdesk',
  'registration',
] as const

const FULFILLMENT_ROLES = [
  'fulfillment',
  'service',
  'pharmacy',
  'diagnostic',
  'lab',
] as const

const FACILITIES_ROLES = [
  'facilities',
  'housekeeping',
  'maintenance',
  'security',
  'ambulance',
] as const

function normalizeRoleValue(value: string | null | undefined): string | null {
  if (!value) return null
  return value.trim().toLowerCase().replace(/[\s-]+/g, '_')
}

function makeRoleSet(values: readonly string[]) {
  return new Set(values.map((value) => normalizeRoleValue(value) as string))
}

const PATIENT_PROFILE_READ_ROLE_SET = makeRoleSet([
  ...ADMIN_ROLES,
  ...PROVIDER_ROLES,
  ...FULFILLMENT_ROLES,
  ...FACILITIES_ROLES,
  ...RECEPTIONIST_ROLES,
  'staff',
])

const PATIENT_REGISTRATION_ROLE_SET = makeRoleSet([
  ...ADMIN_ROLES,
  ...PROVIDER_ROLES,
  ...RECEPTIONIST_ROLES,
  'staff',
])

const PATIENT_CLINICAL_EDIT_ROLE_SET = makeRoleSet([
  ...ADMIN_ROLES,
  ...PROVIDER_ROLES,
])

const APPOINTMENT_BOOKING_ROLE_SET = makeRoleSet([
  ...ADMIN_ROLES,
  ...PROVIDER_ROLES,
  ...RECEPTIONIST_ROLES,
  'staff',
])

const REPORT_SCAN_UPLOAD_ROLE_SET = makeRoleSet([
  ...ADMIN_ROLES,
  ...PROVIDER_ROLES,
  ...FULFILLMENT_ROLES,
])

const PROVIDER_ACTOR_ROLE_SET = makeRoleSet([
  ...ADMIN_ROLES,
  ...PROVIDER_ROLES,
])

const PROVIDER_ONLY_ROLE_SET = makeRoleSet([
  ...PROVIDER_ROLES,
])

const PATIENT_ROLE_SET = makeRoleSet(['patient'])

export const PATIENT_READ_ROLES = Object.freeze(Array.from(PATIENT_PROFILE_READ_ROLE_SET))
export const PATIENT_REGISTRATION_ROLES = Object.freeze(Array.from(PATIENT_REGISTRATION_ROLE_SET))
export const PATIENT_CLINICAL_EDIT_ROLES = Object.freeze(Array.from(PATIENT_CLINICAL_EDIT_ROLE_SET))
export const APPOINTMENT_BOOKING_ROLES = Object.freeze(Array.from(APPOINTMENT_BOOKING_ROLE_SET))
export const REPORT_AND_SCAN_UPLOAD_ROLES = Object.freeze(Array.from(REPORT_SCAN_UPLOAD_ROLE_SET))

export function normalizeAccessRole(role: string | null | undefined): string | null {
  return normalizeRoleValue(role)
}

export function resolveEffectiveRole(source: RoleSource): string | null {
  return normalizeRoleValue(source.role_override ?? source.role ?? null)
}

export function hasAnyRole(role: string | null | undefined, allowedRoles: readonly string[]): boolean {
  const normalizedRole = normalizeRoleValue(role)
  if (!normalizedRole) return false

  const allowed = makeRoleSet(allowedRoles)
  return allowed.has(normalizedRole)
}

export function canReadPatientProfiles(role: string | null | undefined): boolean {
  const normalizedRole = normalizeRoleValue(role)
  return normalizedRole ? PATIENT_PROFILE_READ_ROLE_SET.has(normalizedRole) : false
}

export function canRegisterPatients(role: string | null | undefined): boolean {
  const normalizedRole = normalizeRoleValue(role)
  return normalizedRole ? PATIENT_REGISTRATION_ROLE_SET.has(normalizedRole) : false
}

export function canEditClinicalPatientProfile(role: string | null | undefined): boolean {
  const normalizedRole = normalizeRoleValue(role)
  return normalizedRole ? PATIENT_CLINICAL_EDIT_ROLE_SET.has(normalizedRole) : false
}

export function canBookAppointments(role: string | null | undefined): boolean {
  const normalizedRole = normalizeRoleValue(role)
  return normalizedRole ? APPOINTMENT_BOOKING_ROLE_SET.has(normalizedRole) : false
}

export function canUploadReportsAndScans(role: string | null | undefined): boolean {
  const normalizedRole = normalizeRoleValue(role)
  return normalizedRole ? REPORT_SCAN_UPLOAD_ROLE_SET.has(normalizedRole) : false
}

export function canActAsProvider(role: string | null | undefined): boolean {
  const normalizedRole = normalizeRoleValue(role)
  return normalizedRole ? PROVIDER_ACTOR_ROLE_SET.has(normalizedRole) : false
}

export function isProviderRole(role: string | null | undefined): boolean {
  const normalizedRole = normalizeRoleValue(role)
  return normalizedRole ? PROVIDER_ONLY_ROLE_SET.has(normalizedRole) : false
}

export function isPatientRole(role: string | null | undefined): boolean {
  const normalizedRole = normalizeRoleValue(role)
  return normalizedRole ? PATIENT_ROLE_SET.has(normalizedRole) : false
}

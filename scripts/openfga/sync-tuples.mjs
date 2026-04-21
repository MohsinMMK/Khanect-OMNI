/**
 * OpenFGA Tuple Sync Script
 *
 * Synchronizes OpenFGA authorization tuples from the Supabase database.
 * Covers: tenant roles, patient relations, appointment relations, and
 * domain-scoped tenant relations (billing, staff, document, etc.).
 *
 * LOCAL EXECUTION:
 *   This script depends on @supabase/supabase-js which is installed in
 *   apps/web-vite/. Run from that package directory:
 *
 *     cd apps/web-vite
 *     node ../../scripts/openfga/sync-tuples.mjs --dry-run
 *     node ../../scripts/openfga/sync-tuples.mjs --apply
 *     node ../../scripts/openfga/sync-tuples.mjs --verify --strict
 *
 *   Required env vars:
 *     OPENFGA_API_URL, OPENFGA_STORE_ID, OPENFGA_AUTHORIZATION_MODEL_ID
 *     SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL), SUPABASE_SERVICE_ROLE_KEY
 *
 * KUBERNETES:
 *   See tuple-sync-cronjob.yaml — runs every 6h in the auth namespace.
 */

import { createClient } from '@supabase/supabase-js'

function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function hasValue(value) {
  return normalizeText(value).length > 0
}

function getFlag(name) {
  return process.argv.slice(2).includes(`--${name}`)
}

function getOption(name, fallback = '') {
  const prefix = `--${name}=`
  const match = process.argv.slice(2).find((value) => value.startsWith(prefix))
  return match ? match.slice(prefix.length) : fallback
}

function toUserObject(userId) {
  return `user:${userId}`
}

function toTenantObject(tenantId) {
  return `tenant:${tenantId}`
}

function toPatientObject(patientId) {
  return `patient:${patientId}`
}

function toAppointmentObject(appointmentId) {
  return `appointment:${appointmentId}`
}

/**
 * Domain-scoped types from the expanded OpenFGA model (v0.5).
 * Each tenant gets one object per type (e.g. billing:{tenantId}) with a
 * tenant relation to the tenant object. Computed permissions (can_read,
 * can_write) derive from tenant roles — no per-object tuples needed.
 */
const DOMAIN_TYPES = [
  'billing',
  'dashboard',
  'staff',
  'document',
  'schedule',
  'settings',
  'platform',
  'compliance',
  'facilities',
  'ward',
  'lab',
  'fulfillment',
  'livekit',
  'task',
  'alert',
  'engagement',
  'ai',
  'referrals',
  'statistics',
  'inpatient',
]

const ROLE_TO_RELATION = new Map([
  ['admin', 'admin'],
  ['tenant_admin', 'admin'],
  ['super_admin', 'admin'],
  ['accounts', 'admin'],
  ['it', 'admin'],
  ['supervisor', 'admin'],
  ['manager', 'admin'],
  ['provider', 'provider'],
  ['doctor', 'provider'],
  ['medical', 'provider'],
  ['nursing', 'provider'],
  ['emergency', 'provider'],
  ['dietician', 'provider'],
  ['clinician', 'provider'],
  ['receptionist', 'receptionist'],
  ['front_desk', 'receptionist'],
  ['frontdesk', 'receptionist'],
  ['registration', 'receptionist'],
  ['staff', 'receptionist'],
  ['fulfillment', 'fulfillment'],
  ['service', 'fulfillment'],
  ['pharmacy', 'fulfillment'],
  ['diagnostic', 'fulfillment'],
  ['lab', 'fulfillment'],
  ['facilities', 'fulfillment'],
  ['housekeeping', 'fulfillment'],
  ['maintenance', 'fulfillment'],
  ['security', 'fulfillment'],
  ['ambulance', 'fulfillment'],
  ['patient', 'patient'],
])

function normalizeRole(role) {
  return normalizeText(role).toLowerCase().replace(/[\s-]+/g, '_')
}

function extractRoleSlug(roleData) {
  if (!roleData) return ''
  if (Array.isArray(roleData)) {
    if (roleData.length === 0) return ''
    return normalizeText(roleData[0].slug)
  }
  return normalizeText(roleData.slug)
}

function serializeTupleKey(tupleKey) {
  return `${tupleKey.user}|${tupleKey.relation}|${tupleKey.object}`
}

function dedupeTupleKeys(tupleKeys) {
  const deduped = new Map()
  for (const tupleKey of tupleKeys) {
    const normalized = {
      user: normalizeText(tupleKey.user),
      relation: normalizeText(tupleKey.relation),
      object: normalizeText(tupleKey.object),
    }
    deduped.set(serializeTupleKey(normalized), normalized)
  }
  return Array.from(deduped.values())
}

function diffTupleKeys(currentTupleKeys, desiredTupleKeys) {
  const currentByKey = new Map(dedupeTupleKeys(currentTupleKeys).map((tuple) => [serializeTupleKey(tuple), tuple]))
  const desiredByKey = new Map(dedupeTupleKeys(desiredTupleKeys).map((tuple) => [serializeTupleKey(tuple), tuple]))

  return {
    writes: Array.from(desiredByKey.entries()).filter(([key]) => !currentByKey.has(key)).map(([, tuple]) => tuple),
    deletes: Array.from(currentByKey.entries()).filter(([key]) => !desiredByKey.has(key)).map(([, tuple]) => tuple),
  }
}

function buildHeaders(config) {
  const headers = { 'Content-Type': 'application/json' }
  if (config.apiToken) {
    headers.Authorization = `Bearer ${config.apiToken}`
  }
  return headers
}

function buildStoreUrl(config, pathname) {
  return `${config.apiUrl.replace(/\/+$/, '')}/stores/${config.storeId}${pathname}`
}

async function readTuples(config, filter = {}) {
  let continuationToken
  const tupleKeys = []

  do {
    const response = await fetch(buildStoreUrl(config, '/read'), {
      method: 'POST',
      headers: buildHeaders(config),
      cache: 'no-store',
      body: JSON.stringify({
        authorization_model_id: config.authorizationModelId,
        tuple_key: filter,
        continuation_token: continuationToken,
        page_size: 100,
      }),
    })

    if (!response.ok) {
      throw new Error(`OpenFGA read failed with status ${response.status}`)
    }

    const payload = await response.json()
    for (const tuple of payload.tuples ?? []) {
      const tupleKey = tuple.key ?? tuple.tuple_key
      if (tupleKey) {
        tupleKeys.push(tupleKey)
      }
    }
    continuationToken = normalizeText(payload.continuation_token) || undefined
  } while (continuationToken)

  return dedupeTupleKeys(tupleKeys)
}

async function writeTuples(config, diff) {
  if (diff.writes.length === 0 && diff.deletes.length === 0) {
    return
  }

  const response = await fetch(buildStoreUrl(config, '/write'), {
    method: 'POST',
    headers: buildHeaders(config),
    cache: 'no-store',
    body: JSON.stringify({
      authorization_model_id: config.authorizationModelId,
      writes: { tuple_keys: dedupeTupleKeys(diff.writes) },
      deletes: { tuple_keys: dedupeTupleKeys(diff.deletes) },
    }),
  })

  if (!response.ok) {
    throw new Error(`OpenFGA write failed with status ${response.status}`)
  }
}

function createOpenFgaConfig() {
  const config = {
    apiUrl: normalizeText(process.env.OPENFGA_API_URL),
    storeId: normalizeText(process.env.OPENFGA_STORE_ID),
    authorizationModelId: normalizeText(process.env.OPENFGA_AUTHORIZATION_MODEL_ID),
    apiToken: normalizeText(process.env.OPENFGA_API_TOKEN) || null,
  }

  const missing = Object.entries({
    OPENFGA_API_URL: config.apiUrl,
    OPENFGA_STORE_ID: config.storeId,
    OPENFGA_AUTHORIZATION_MODEL_ID: config.authorizationModelId,
  })
    .filter(([, value]) => !hasValue(value))
    .map(([key]) => key)

  if (missing.length > 0) {
    throw new Error(`Missing OpenFGA configuration: ${missing.join(', ')}`)
  }

  return config
}

function createSupabaseAdminClient() {
  const supabaseUrl = normalizeText(process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL)
  const serviceRoleKey = normalizeText(process.env.SUPABASE_SERVICE_ROLE_KEY)

  if (!hasValue(supabaseUrl) || !hasValue(serviceRoleKey)) {
    throw new Error('Missing Supabase admin configuration: NEXT_PUBLIC_SUPABASE_URL or SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY')
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

function buildTenantTupleKeysFromRbac(users, userRoles, profiles) {
  const tupleKeys = []
  const seen = new Set()

  function add(userId, tenantId, roleSlug) {
    if (!hasValue(userId) || !hasValue(tenantId)) return
    const key = `${userId}|${tenantId}|${roleSlug}`
    if (seen.has(key)) return
    seen.add(key)

    const tenantObject = toTenantObject(tenantId)
    const userObject = toUserObject(userId)
    tupleKeys.push({ user: userObject, relation: 'member', object: tenantObject })

    const relation = ROLE_TO_RELATION.get(normalizeRole(roleSlug))
    if (relation) {
      tupleKeys.push({ user: userObject, relation, object: tenantObject })
    }
  }

  for (const user of users ?? []) {
    const slug = extractRoleSlug(user.roles)
    add(user.id, user.tenant_id, slug)
  }

  for (const ur of userRoles ?? []) {
    const slug = extractRoleSlug(ur.roles)
    add(ur.user_id, ur.tenant_id, slug)
  }

  for (const profile of profiles ?? []) {
    add(profile.id, profile.tenant_id, profile.role)
  }

  return dedupeTupleKeys(tupleKeys)
}

function buildPatientTupleKeys(patient, providerIds = []) {
  const tupleKeys = [
    {
      user: toPatientObject(patient.id),
      relation: 'tenant',
      object: toTenantObject(patient.tenant_id),
    },
  ]

  if (hasValue(patient.user_id)) {
    tupleKeys.push({
      user: toUserObject(patient.user_id),
      relation: 'self_user',
      object: toPatientObject(patient.id),
    })
  }

  for (const providerId of providerIds.filter(hasValue)) {
    tupleKeys.push({
      user: toUserObject(providerId),
      relation: 'assigned_provider',
      object: toPatientObject(patient.id),
    })
  }

  return dedupeTupleKeys(tupleKeys)
}

function buildAppointmentTupleKeys(appointment) {
  const tupleKeys = [
    {
      user: toAppointmentObject(appointment.id),
      relation: 'tenant',
      object: toTenantObject(appointment.tenant_id),
    },
    {
      user: toPatientObject(appointment.patient_id),
      relation: 'patient',
      object: toAppointmentObject(appointment.id),
    },
  ]

  if (hasValue(appointment.provider_id)) {
    tupleKeys.push({
      user: toUserObject(appointment.provider_id),
      relation: 'assigned_provider',
      object: toAppointmentObject(appointment.id),
    })
  }

  return dedupeTupleKeys(tupleKeys)
}

function buildDomainTenantTupleKeys(tenantId) {
  const tenantObject = toTenantObject(tenantId)
  return DOMAIN_TYPES.map((type) => ({
    user: tenantObject,
    relation: 'tenant',
    object: `${type}:${tenantId}`,
  }))
}

async function replaceObjectTuples(config, object, desiredTupleKeys, applyChanges) {
  const [objectTuples, userTuples] = await Promise.all([
    readTuples(config, { object }),
    readTuples(config, { user: object }),
  ])
  const currentTupleKeys = dedupeTupleKeys([...objectTuples, ...userTuples])
  const diff = diffTupleKeys(currentTupleKeys, desiredTupleKeys)

  if (applyChanges) {
    await writeTuples(config, diff)
  }

  return diff
}

async function loadActiveGraph(supabase) {
  const [
    { data: tenants, error: tenantsError },
    { data: profiles, error: profilesError },
    { data: users, error: usersError },
    { data: userRoles, error: userRolesError },
    { data: patients, error: patientsError },
    { data: appointments, error: appointmentsError },
  ] = await Promise.all([
    supabase.from('tenants').select('id, name, is_active').eq('is_active', true),
    supabase.from('profiles').select('id, tenant_id, role'),
    supabase.from('users').select('id, tenant_id, role_id, roles(slug)'),
    supabase.from('user_roles').select('user_id, tenant_id, role_id, roles(slug)'),
    supabase.from('patients').select('id, tenant_id, user_id').eq('is_active', true),
    supabase.from('appointments').select('id, tenant_id, patient_id, provider_id'),
  ])

  if (tenantsError) throw new Error(`Failed to load tenants: ${tenantsError.message}`)
  if (profilesError) throw new Error(`Failed to load profiles: ${profilesError.message}`)
  if (usersError) throw new Error(`Failed to load users: ${usersError.message}`)
  if (userRolesError) throw new Error(`Failed to load user_roles: ${userRolesError.message}`)
  if (patientsError) throw new Error(`Failed to load patients: ${patientsError.message}`)
  if (appointmentsError) throw new Error(`Failed to load appointments: ${appointmentsError.message}`)

  return {
    tenants: tenants ?? [],
    profiles: profiles ?? [],
    users: users ?? [],
    userRoles: userRoles ?? [],
    patients: patients ?? [],
    appointments: appointments ?? [],
  }
}

async function main() {
  const isVerify = getFlag('verify')
  const applyChanges = getFlag('apply') && !getFlag('dry-run') && !isVerify
  const tenantFilter = normalizeText(getOption('tenant', ''))
  const openfgaConfig = createOpenFgaConfig()
  const supabase = createSupabaseAdminClient()
  const graph = await loadActiveGraph(supabase)

  const activeTenants = graph.tenants.filter((tenant) => !tenantFilter || tenant.id === tenantFilter)
  const appointmentsByTenant = new Map()
  const providerIdsByPatient = new Map()

  for (const appointment of graph.appointments) {
    const appointmentBucket = appointmentsByTenant.get(appointment.tenant_id) ?? []
    appointmentBucket.push(appointment)
    appointmentsByTenant.set(appointment.tenant_id, appointmentBucket)

    const patientProviders = providerIdsByPatient.get(appointment.patient_id) ?? new Set()
    if (hasValue(appointment.provider_id)) {
      patientProviders.add(appointment.provider_id)
    }
    providerIdsByPatient.set(appointment.patient_id, patientProviders)
  }

  const uncoveredTenants = []
  let tenantWrites = 0
  let tenantDeletes = 0
  let resourceWrites = 0
  let resourceDeletes = 0
  let domainWrites = 0
  let domainDeletes = 0

  for (const tenant of activeTenants) {
    const tenantAppointments = appointmentsByTenant.get(tenant.id) ?? []
    const tenantPatients = graph.patients.filter((patient) => patient.tenant_id === tenant.id)
    const tenantProfiles = (graph.profiles ?? []).filter((p) => p.tenant_id === tenant.id)
    const tenantUsers = (graph.users ?? []).filter((u) => u.tenant_id === tenant.id)
    const tenantUserRoles = (graph.userRoles ?? []).filter((ur) => ur.tenant_id === tenant.id)

    const tenantTupleKeys = buildTenantTupleKeysFromRbac(tenantUsers, tenantUserRoles, tenantProfiles)
    const tenantDiff = await replaceObjectTuples(
      openfgaConfig,
      toTenantObject(tenant.id),
      tenantTupleKeys,
      applyChanges
    )

    tenantWrites += tenantDiff.writes.length
    tenantDeletes += tenantDiff.deletes.length

    const adminCount = tenantTupleKeys.filter((tuple) => tuple.relation === 'admin').length
    if (tenantTupleKeys.length === 0 || adminCount === 0) {
      uncoveredTenants.push({
        tenantId: tenant.id,
        tenantName: tenant.name ?? tenant.id,
        tupleCount: tenantTupleKeys.length,
        adminTupleCount: adminCount,
      })
    }

    for (const patient of tenantPatients) {
      const patientDiff = await replaceObjectTuples(
        openfgaConfig,
        toPatientObject(patient.id),
        buildPatientTupleKeys(patient, Array.from(providerIdsByPatient.get(patient.id) ?? [])),
        applyChanges
      )
      resourceWrites += patientDiff.writes.length
      resourceDeletes += patientDiff.deletes.length
    }

    for (const appointment of tenantAppointments) {
      const appointmentDiff = await replaceObjectTuples(
        openfgaConfig,
        toAppointmentObject(appointment.id),
        buildAppointmentTupleKeys(appointment),
        applyChanges
      )
      resourceWrites += appointmentDiff.writes.length
      resourceDeletes += appointmentDiff.deletes.length
    }

    // Sync domain-scoped tenant relation tuples (billing, staff, document, etc.)
    const domainTupleKeys = buildDomainTenantTupleKeys(tenant.id)
    for (const domainType of DOMAIN_TYPES) {
      const desired = domainTupleKeys.filter((t) => t.object === `${domainType}:${tenant.id}`)
      const domainDiff = await replaceObjectTuples(
        openfgaConfig,
        `${domainType}:${tenant.id}`,
        desired,
        applyChanges
      )
      domainWrites += domainDiff.writes.length
      domainDeletes += domainDiff.deletes.length
    }
  }

  const totalChanges = tenantWrites + tenantDeletes + resourceWrites + resourceDeletes + domainWrites + domainDeletes

  console.log(JSON.stringify({
    mode: isVerify ? 'verify' : (applyChanges ? 'apply' : 'dry-run'),
    tenantFilter: tenantFilter || null,
    tenantCount: activeTenants.length,
    uncoveredTenants,
    changes: {
      tenantWrites,
      tenantDeletes,
      resourceWrites,
      resourceDeletes,
      domainWrites,
      domainDeletes,
    },
    driftDetected: totalChanges > 0,
  }, null, 2))

  if (isVerify && totalChanges > 0) {
    process.exit(1)
  }

  if (getFlag('strict') && uncoveredTenants.length > 0) {
    process.exit(1)
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})

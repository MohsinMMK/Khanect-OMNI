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

function buildTenantTupleKeys(profiles) {
  const tupleKeys = []
  for (const profile of profiles) {
    const tenantObject = toTenantObject(profile.tenant_id)
    const userObject = toUserObject(profile.id)
    tupleKeys.push({ user: userObject, relation: 'member', object: tenantObject })

    const relation = ROLE_TO_RELATION.get(normalizeRole(profile.role))
    if (relation) {
      tupleKeys.push({ user: userObject, relation, object: tenantObject })
    }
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
  const [{ data: tenants, error: tenantsError }, { data: profiles, error: profilesError }, { data: patients, error: patientsError }, { data: appointments, error: appointmentsError }] = await Promise.all([
    supabase.from('tenants').select('id, name, is_active').eq('is_active', true),
    supabase.from('profiles').select('id, tenant_id, role'),
    supabase.from('patients').select('id, tenant_id').eq('is_active', true),
    supabase.from('appointments').select('id, tenant_id, patient_id, provider_id'),
  ])

  if (tenantsError) throw new Error(`Failed to load tenants: ${tenantsError.message}`)
  if (profilesError) throw new Error(`Failed to load profiles: ${profilesError.message}`)
  if (patientsError) throw new Error(`Failed to load patients: ${patientsError.message}`)
  if (appointmentsError) throw new Error(`Failed to load appointments: ${appointmentsError.message}`)

  return {
    tenants: tenants ?? [],
    profiles: profiles ?? [],
    patients: patients ?? [],
    appointments: appointments ?? [],
  }
}

async function main() {
  const applyChanges = getFlag('apply') && !getFlag('dry-run')
  const tenantFilter = normalizeText(getOption('tenant', ''))
  const openfgaConfig = createOpenFgaConfig()
  const supabase = createSupabaseAdminClient()
  const graph = await loadActiveGraph(supabase)

  const activeTenants = graph.tenants.filter((tenant) => !tenantFilter || tenant.id === tenantFilter)
  const profilesByTenant = new Map()
  const appointmentsByTenant = new Map()
  const providerIdsByPatient = new Map()

  for (const profile of graph.profiles) {
    const bucket = profilesByTenant.get(profile.tenant_id) ?? []
    bucket.push(profile)
    profilesByTenant.set(profile.tenant_id, bucket)
  }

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

  for (const tenant of activeTenants) {
    const tenantProfiles = profilesByTenant.get(tenant.id) ?? []
    const tenantAppointments = appointmentsByTenant.get(tenant.id) ?? []
    const tenantPatients = graph.patients.filter((patient) => patient.tenant_id === tenant.id)
    const tenantTupleKeys = buildTenantTupleKeys(tenantProfiles)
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
  }

  console.log(JSON.stringify({
    mode: applyChanges ? 'apply' : 'dry-run',
    tenantFilter: tenantFilter || null,
    tenantCount: activeTenants.length,
    uncoveredTenants,
    changes: {
      tenantWrites,
      tenantDeletes,
      resourceWrites,
      resourceDeletes,
    },
  }, null, 2))

  if (getFlag('strict') && uncoveredTenants.length > 0) {
    process.exit(1)
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})


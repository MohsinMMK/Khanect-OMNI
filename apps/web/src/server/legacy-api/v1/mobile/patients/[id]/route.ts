import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import {
  canEditClinicalPatientProfile,
  canReadPatientProfiles,
  canRegisterPatients,
  isProviderRole,
  resolveEffectiveRole,
} from '@/lib/auth/role-capabilities'
import { authorizeAccess } from '@/lib/auth/openfga'
import { createClient } from '@/lib/supabase/server'

const updatePatientSchema = z.object({
  first_name: z.string().trim().min(1).max(120).optional(),
  last_name: z.string().trim().min(1).max(120).optional(),
  date_of_birth: z.string().date().optional(),
  gender: z.enum(['male', 'female', 'other', 'unknown']).optional(),
  phone: z.string().trim().min(3).max(32).optional(),
  email: z.string().trim().email().max(320).optional(),
  address: z.string().trim().max(500).optional(),
  emergency_contact_name: z.string().trim().max(120).optional(),
  emergency_contact_phone: z.string().trim().max(32).optional(),
  blood_group: z.string().trim().max(10).optional(),
  allergies: z.union([z.string().trim().max(1000), z.array(z.string().trim().max(120)).max(20)]).optional(),
})

const CLINICAL_FIELDS = new Set(['blood_group', 'allergies'])

async function isAssignedProviderForPatient(
  supabase: Awaited<ReturnType<typeof createClient>>,
  tenantId: string,
  patientId: string,
  userId: string,
  role: string | null
): Promise<boolean> {
  if (!isProviderRole(role)) {
    return false
  }

  const { data, error } = await supabase
    .from('appointments')
    .select('id')
    .eq('tenant_id', tenantId)
    .eq('patient_id', patientId)
    .eq('provider_id', userId)
    .limit(1)

  if (error) {
    return false
  }

  return Boolean(data?.length)
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: patientId } = await params
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 })
    }

    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('tenant_id, role, role_override, patient_id')
      .eq('id', user.id)
      .single()

    if (userError || !userData) {
      return NextResponse.json({ error: { code: 'USER_NOT_FOUND', message: 'User profile not found' } }, { status: 404 })
    }

    if (!userData.tenant_id) {
      return NextResponse.json({ error: { code: 'TENANT_NOT_FOUND', message: 'Tenant not found' } }, { status: 403 })
    }

    const effectiveRole = resolveEffectiveRole({
      role: userData.role,
      role_override: userData.role_override,
    })

    if (!canReadPatientProfiles(effectiveRole)) {
      return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Insufficient permissions' } }, { status: 403 })
    }

    const assignedProvider = await isAssignedProviderForPatient(
      supabase,
      userData.tenant_id,
      patientId,
      user.id,
      effectiveRole
    )

    const readDecision = await authorizeAccess({
      action: 'patient.read',
      userId: user.id,
      tenantId: userData.tenant_id,
      role: effectiveRole,
      patientId,
      isPatientSelf: userData.patient_id === patientId,
      isAssignedProvider: assignedProvider,
    })

    if (!readDecision.allowed) {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Access denied by authorization policy' } },
        { status: 403 }
      )
    }

    const { data: patient, error } = await supabase
      .from('patients')
      .select(`
        id,
        tenant_id,
        first_name,
        last_name,
        date_of_birth,
        phone,
        email,
        address,
        emergency_contact_name,
        emergency_contact_phone,
        blood_group,
        allergies,
        created_at,
        updated_at
      `)
      .eq('id', patientId)
      .eq('tenant_id', userData.tenant_id)
      .single()

    if (error || !patient) {
      return NextResponse.json({ error: { code: 'PATIENT_NOT_FOUND', message: 'Patient not found' } }, { status: 404 })
    }

    const [{ data: appointments }, { data: tasks }, { data: bed }] = await Promise.all([
      supabase
        .from('appointments')
        .select('id, scheduled_at, status, reason, notes')
        .eq('patient_id', patientId)
        .eq('tenant_id', userData.tenant_id)
        .order('scheduled_at', { ascending: false })
        .limit(10),
      supabase
        .from('tasks')
        .select('id, title, status, priority, due_at')
        .eq('tenant_id', userData.tenant_id)
        .in('status', ['pending', 'in_progress'])
        .limit(20),
      supabase
        .from('beds')
        .select('id, bed_number, ward_id, status')
        .eq('patient_id', patientId)
        .eq('tenant_id', userData.tenant_id)
        .single()
    ])

    return NextResponse.json({
      data: {
        ...patient,
        appointments: appointments || [],
        tasks: tasks || [],
        currentBed: bed || null
      }
    })
  } catch {
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: patientId } = await params
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 })
    }

    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('tenant_id, role, role_override, patient_id')
      .eq('id', user.id)
      .single()

    if (userError || !userData) {
      return NextResponse.json({ error: { code: 'USER_NOT_FOUND', message: 'User profile not found' } }, { status: 404 })
    }

    if (!userData.tenant_id) {
      return NextResponse.json({ error: { code: 'TENANT_NOT_FOUND', message: 'Tenant not found' } }, { status: 403 })
    }

    const effectiveRole = resolveEffectiveRole({
      role: userData.role,
      role_override: userData.role_override,
    })

    const canEditNonClinical = canRegisterPatients(effectiveRole)
    const canEditClinical = canEditClinicalPatientProfile(effectiveRole)

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        { error: { code: 'INVALID_JSON', message: 'Request body must be valid JSON' } },
        { status: 400 }
      )
    }

    const parsed = updatePatientSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: parsed.error.message, details: parsed.error.issues } },
        { status: 400 }
      )
    }

    const updates = parsed.data
    const updateKeys = Object.keys(updates)
    if (updateKeys.length === 0) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'At least one field is required' } },
        { status: 400 }
      )
    }

    const hasClinicalChange = updateKeys.some((key) => CLINICAL_FIELDS.has(key))
    const hasNonClinicalChange = updateKeys.some((key) => !CLINICAL_FIELDS.has(key))

    if (hasNonClinicalChange && !canEditNonClinical) {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Insufficient permissions to update patient profile' } },
        { status: 403 }
      )
    }

    if (hasClinicalChange && !canEditClinical) {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Only providers can update clinical profile fields' } },
        { status: 403 }
      )
    }

    const assignedProvider = await isAssignedProviderForPatient(
      supabase,
      userData.tenant_id,
      patientId,
      user.id,
      effectiveRole
    )

    if (hasNonClinicalChange) {
      const profileDecision = await authorizeAccess({
        action: 'patient.edit_profile',
        userId: user.id,
        tenantId: userData.tenant_id,
        role: effectiveRole,
        patientId,
        isPatientSelf: userData.patient_id === patientId,
        isAssignedProvider: assignedProvider,
      })

      if (!profileDecision.allowed) {
        return NextResponse.json(
          { error: { code: 'FORBIDDEN', message: 'Access denied by authorization policy' } },
          { status: 403 }
        )
      }
    }

    if (hasClinicalChange) {
      const clinicalDecision = await authorizeAccess({
        action: 'patient.edit_clinical',
        userId: user.id,
        tenantId: userData.tenant_id,
        role: effectiveRole,
        patientId,
        isPatientSelf: userData.patient_id === patientId,
        isAssignedProvider: assignedProvider,
      })

      if (!clinicalDecision.allowed) {
        return NextResponse.json(
          { error: { code: 'FORBIDDEN', message: 'Access denied by authorization policy' } },
          { status: 403 }
        )
      }
    }

    const { data: updatedPatient, error: updateError } = await supabase
      .from('patients')
      .update({
        ...updates,
        updated_by: user.id,
      })
      .eq('id', patientId)
      .eq('tenant_id', userData.tenant_id)
      .select(`
        id,
        first_name,
        last_name,
        date_of_birth,
        gender,
        phone,
        email,
        address,
        emergency_contact_name,
        emergency_contact_phone,
        blood_group,
        allergies,
        created_at,
        updated_at
      `)
      .single()

    if (updateError || !updatedPatient) {
      return NextResponse.json(
        { error: { code: 'UPDATE_ERROR', message: updateError?.message ?? 'Failed to update patient' } },
        { status: 500 }
      )
    }

    return NextResponse.json({ data: updatedPatient })
  } catch {
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import {
  canReadPatientProfiles,
  canRegisterPatients,
  resolveEffectiveRole,
} from '@/lib/auth/role-capabilities'
import { authorizeAccess } from '@/lib/auth/openfga'
import { createClient } from '@/lib/supabase/server'

const createPatientSchema = z.object({
  first_name: z.string().trim().min(1).max(120),
  last_name: z.string().trim().min(1).max(120),
  date_of_birth: z.string().date().optional(),
  gender: z.enum(['male', 'female', 'other', 'unknown']),
  phone: z.string().trim().min(3).max(32),
  email: z.string().trim().email().max(320).optional(),
  address: z.string().trim().max(500).optional(),
  emergency_contact_name: z.string().trim().max(120).optional(),
  emergency_contact_phone: z.string().trim().max(32).optional(),
  blood_group: z.string().trim().max(10).optional(),
  allergies: z.union([z.string().trim().max(1000), z.array(z.string().trim().max(120)).max(20)]).optional(),
})

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 })
    }

    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('tenant_id, role, role_override')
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

    const readDecision = await authorizeAccess({
      action: 'patient.read',
      userId: user.id,
      tenantId: userData.tenant_id,
      role: effectiveRole,
    })

    if (!readDecision.allowed) {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Access denied by authorization policy' } },
        { status: 403 }
      )
    }

    const searchParams = request.nextUrl.searchParams
    const wardId = searchParams.get('ward_id')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    let query = supabase
      .from('patients')
      .select(`
        id,
        first_name,
        last_name,
        date_of_birth,
        phone,
        blood_group,
        allergies,
        created_at
      `, { count: 'exact' })
      .eq('tenant_id', userData.tenant_id)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (wardId) {
      const { data: beds } = await supabase
        .from('beds')
        .select('patient_id')
        .eq('ward_id', wardId)
        .eq('status', 'occupied')
      
      const patientIds = beds?.map(b => b.patient_id).filter(Boolean) || []
      if (patientIds.length > 0) {
        query = query.in('id', patientIds)
      } else {
        return NextResponse.json({ data: [], total: 0, offset, limit })
      }
    }

    const { data: patients, error, count } = await query

    if (error) {
      return NextResponse.json({ error: { code: 'QUERY_ERROR', message: error.message } }, { status: 500 })
    }

    return NextResponse.json({
      data: patients,
      total: count || 0,
      offset,
      limit
    })
  } catch {
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 })
    }

    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('tenant_id, role, role_override')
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

    if (!canRegisterPatients(effectiveRole)) {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Insufficient permissions to register patients' } },
        { status: 403 }
      )
    }

    const registerDecision = await authorizeAccess({
      action: 'patient.register',
      userId: user.id,
      tenantId: userData.tenant_id,
      role: effectiveRole,
    })

    if (!registerDecision.allowed) {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Access denied by authorization policy' } },
        { status: 403 }
      )
    }

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        { error: { code: 'INVALID_JSON', message: 'Request body must be valid JSON' } },
        { status: 400 }
      )
    }

    const parsed = createPatientSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: parsed.error.message, details: parsed.error.issues } },
        { status: 400 }
      )
    }

    const payload = parsed.data

    const { data: createdPatient, error: createError } = await supabase
      .from('patients')
      .insert({
        tenant_id: userData.tenant_id,
        first_name: payload.first_name,
        last_name: payload.last_name,
        date_of_birth: payload.date_of_birth ?? null,
        gender: payload.gender,
        phone: payload.phone,
        email: payload.email ?? null,
        address: payload.address ?? null,
        emergency_contact_name: payload.emergency_contact_name ?? null,
        emergency_contact_phone: payload.emergency_contact_phone ?? null,
        blood_group: payload.blood_group ?? null,
        allergies: payload.allergies ?? null,
        created_by: user.id,
        updated_by: user.id,
      })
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

    if (createError || !createdPatient) {
      return NextResponse.json(
        { error: { code: 'CREATE_ERROR', message: createError?.message ?? 'Failed to create patient' } },
        { status: 500 }
      )
    }

    return NextResponse.json({ data: createdPatient }, { status: 201 })
  } catch {
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } }, { status: 500 })
  }
}

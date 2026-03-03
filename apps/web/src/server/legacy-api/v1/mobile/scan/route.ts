import { NextRequest, NextResponse } from 'next/server'
import { canReadPatientProfiles, resolveEffectiveRole } from '@/lib/auth/role-capabilities'
import { authorizeAccess } from '@/lib/auth/openfga'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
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

    const body = await request.json()
    const { barcode } = body

    if (!barcode || typeof barcode !== 'string') {
      return NextResponse.json({ error: { code: 'INVALID_BARCODE', message: 'Barcode is required' } }, { status: 400 })
    }

    const patientIdMatch = barcode.match(/^PAT-(.+)$/i) || barcode.match(/^([a-f0-9-]{36})$/i)
    
    if (!patientIdMatch) {
      return NextResponse.json({ error: { code: 'INVALID_FORMAT', message: 'Unrecognized barcode format' } }, { status: 400 })
    }

    const patientId = patientIdMatch[1]
    const lookupDecision = await authorizeAccess({
      action: 'scan.lookup',
      userId: user.id,
      tenantId: userData.tenant_id,
      role: effectiveRole,
      patientId,
      isPatientSelf: userData.patient_id === patientId,
    })

    if (!lookupDecision.allowed) {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Access denied by authorization policy' } },
        { status: 403 }
      )
    }

    const { data: patient, error } = await supabase
      .from('patients')
      .select(`
        id,
        first_name,
        last_name,
        date_of_birth,
        blood_group,
        allergies,
        phone
      `)
      .eq('id', patientId)
      .eq('tenant_id', userData.tenant_id)
      .single()

    if (error || !patient) {
      return NextResponse.json({ error: { code: 'PATIENT_NOT_FOUND', message: 'No patient found for this barcode' } }, { status: 404 })
    }

    const { data: bed } = await supabase
      .from('beds')
      .select('id, bed_number, ward_id')
      .eq('patient_id', patientId)
      .eq('tenant_id', userData.tenant_id)
      .eq('status', 'occupied')
      .single()

    return NextResponse.json({
      data: {
        patient,
        currentBed: bed || null
      }
    })
  } catch {
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } }, { status: 500 })
  }
}

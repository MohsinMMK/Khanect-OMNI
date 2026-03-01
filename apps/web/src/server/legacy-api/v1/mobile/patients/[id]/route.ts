import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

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
      .select('tenant_id, role')
      .eq('id', user.id)
      .single()

    if (userError || !userData) {
      return NextResponse.json({ error: { code: 'USER_NOT_FOUND', message: 'User profile not found' } }, { status: 404 })
    }

    if (!['staff', 'provider', 'admin'].includes(userData.role)) {
      return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Insufficient permissions' } }, { status: 403 })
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
  } catch (err) {
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } }, { status: 500 })
  }
}

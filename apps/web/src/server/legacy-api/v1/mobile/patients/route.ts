import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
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

    const searchParams = request.nextUrl.searchParams
    const wardId = searchParams.get('ward_id')
    const status = searchParams.get('status')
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
  } catch (err) {
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } }, { status: 500 })
  }
}

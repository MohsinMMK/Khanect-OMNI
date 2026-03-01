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

    const { data: beds, error: bedsError } = await supabase
      .from('beds')
      .select(`
        id,
        bed_number,
        status,
        ward_id,
        patient_id,
        updated_at
      `)
      .eq('tenant_id', userData.tenant_id)

    if (bedsError) {
      return NextResponse.json({ error: { code: 'QUERY_ERROR', message: bedsError.message } }, { status: 500 })
    }

    const wardMap = new Map<string, { id: string; name: string; beds: typeof beds; occupied: number; available: number }>()

    for (const bed of beds || []) {
      if (!wardMap.has(bed.ward_id)) {
        wardMap.set(bed.ward_id, {
          id: bed.ward_id,
          name: `Ward ${bed.ward_id.slice(-4)}`,
          beds: [],
          occupied: 0,
          available: 0
        })
      }
      const ward = wardMap.get(bed.ward_id)!
      ward.beds.push(bed)
      if (bed.status === 'occupied') ward.occupied++
      else if (bed.status === 'available') ward.available++
    }

    return NextResponse.json({
      data: Array.from(wardMap.values()),
      totalBeds: beds?.length || 0,
      occupiedBeds: beds?.filter(b => b.status === 'occupied').length || 0,
      availableBeds: beds?.filter(b => b.status === 'available').length || 0
    })
  } catch (err) {
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } }, { status: 500 })
  }
}

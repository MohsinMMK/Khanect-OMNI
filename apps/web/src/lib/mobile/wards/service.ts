import type { SupabaseClient } from '@supabase/supabase-js'

export async function listWards(supabase: SupabaseClient, tenantId: string) {
  const { data: beds, error } = await supabase
    .from('beds')
    .select('id, bed_number, status, ward_id, patient_id, updated_at')
    .eq('tenant_id', tenantId)
  if (error) throw error

  const wardMap = new Map<
    string,
    {
      id: string
      name: string
      beds: typeof beds
      occupied: number
      available: number
    }
  >()
  for (const bed of beds || []) {
    if (!wardMap.has(bed.ward_id)) {
      wardMap.set(bed.ward_id, {
        id: bed.ward_id,
        name: `Ward ${bed.ward_id.slice(-4)}`,
        beds: [],
        occupied: 0,
        available: 0,
      })
    }
    const ward = wardMap.get(bed.ward_id)!
    ward.beds.push(bed)
    if (bed.status === 'occupied') ward.occupied++
    else if (bed.status === 'available') ward.available++
  }

  return {
    data: Array.from(wardMap.values()),
    totalBeds: beds?.length || 0,
    occupiedBeds: beds?.filter((b) => b.status === 'occupied').length || 0,
    availableBeds: beds?.filter((b) => b.status === 'available').length || 0,
  }
}

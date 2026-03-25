import type { SupabaseClient } from '@supabase/supabase-js'

interface WardBedRow {
  ward_id: string
  status: string
  count: number
}

function isMissingWardSchemaDependency(error: { code?: string; message?: string } | null | undefined) {
  if (!error) {
    return false
  }

  if (error.code === '42P01') {
    return true
  }

  const message = error.message ?? ''
  return (
    message.includes('aggregate_ward_beds') && message.includes('schema cache')
  ) || message.includes('relation "public.beds" does not exist')
}

export async function listWards(supabase: SupabaseClient, tenantId: string) {
  // Use a database-level RPC to aggregate bed counts by ward and status,
  // avoiding fetching every bed row into JS memory.
  const { data: aggregated, error: rpcError } = await supabase.rpc('aggregate_ward_beds', {
    p_tenant_id: tenantId,
  })

  if (!rpcError && aggregated) {
    const rows = aggregated as WardBedRow[]
    const wardMap = new Map<string, { id: string; name: string; occupied: number; available: number }>()

    for (const row of rows) {
      if (!wardMap.has(row.ward_id)) {
        wardMap.set(row.ward_id, {
          id: row.ward_id,
          name: `Ward ${row.ward_id.slice(-4)}`,
          occupied: 0,
          available: 0,
        })
      }
      const ward = wardMap.get(row.ward_id)!
      if (row.status === 'occupied') ward.occupied = row.count
      else if (row.status === 'available') ward.available = row.count
    }

    const wards = Array.from(wardMap.values())
    const totalBeds = wards.reduce((s, w) => s + w.occupied + w.available, 0)
    const occupiedBeds = wards.reduce((s, w) => s + w.occupied, 0)
    const availableBeds = wards.reduce((s, w) => s + w.available, 0)

    return { data: wards, totalBeds, occupiedBeds, availableBeds }
  }

  // Fallback: fetch beds directly if the RPC is not yet deployed.
  const { data: beds, error } = await supabase
    .from('beds')
    .select('id, bed_number, status, ward_id, patient_id, updated_at')
    .eq('tenant_id', tenantId)
  if (error) {
    if (isMissingWardSchemaDependency(error)) {
      return {
        data: [],
        totalBeds: 0,
        occupiedBeds: 0,
        availableBeds: 0,
      }
    }

    throw error
  }

  const wardMap = new Map<
    string,
    { id: string; name: string; occupied: number; available: number }
  >()
  for (const bed of beds || []) {
    if (!wardMap.has(bed.ward_id)) {
      wardMap.set(bed.ward_id, {
        id: bed.ward_id,
        name: `Ward ${bed.ward_id.slice(-4)}`,
        occupied: 0,
        available: 0,
      })
    }
    const ward = wardMap.get(bed.ward_id)!
    if (bed.status === 'occupied') ward.occupied++
    else if (bed.status === 'available') ward.available++
  }

  const wards = Array.from(wardMap.values())
  return {
    data: wards,
    totalBeds: beds?.length || 0,
    occupiedBeds: beds?.filter((b) => b.status === 'occupied').length || 0,
    availableBeds: beds?.filter((b) => b.status === 'available').length || 0,
  }
}

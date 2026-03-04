import type { SupabaseClient } from '@supabase/supabase-js'
import { authorizeAccess } from '@/lib/auth/openfga'

export async function lookupScan(
  supabase: SupabaseClient,
  tenantId: string,
  userId: string,
  role: string,
  patientId: string | undefined,
  input: { barcode: string }
) {
  const { barcode } = input
  if (!barcode || typeof barcode !== 'string') throw new Error('Barcode is required')

  const match = barcode.match(/^PAT-(.+)$/i) || barcode.match(/^([a-f0-9-]{36})$/i)
  if (!match) throw new Error('Unrecognized barcode format')

  const scannedPatientId = match[1]
  const decision = await authorizeAccess({
    action: 'scan.lookup',
    userId,
    tenantId,
    role,
    patientId: scannedPatientId,
    isPatientSelf: patientId === scannedPatientId,
  })
  if (!decision.allowed) throw new Error('FORBIDDEN:Access denied by authorization policy')

  const { data: patient, error } = await supabase
    .from('patients')
    .select('id, first_name, last_name, date_of_birth, blood_group, allergies, phone')
    .eq('id', scannedPatientId)
    .eq('tenant_id', tenantId)
    .single()
  if (error || !patient) throw new Error('No patient found for this barcode')

  const { data: bed } = await supabase
    .from('beds')
    .select('id, bed_number, ward_id')
    .eq('patient_id', scannedPatientId)
    .eq('tenant_id', tenantId)
    .eq('status', 'occupied')
    .single()

  return { data: { patient, currentBed: bed || null } }
}

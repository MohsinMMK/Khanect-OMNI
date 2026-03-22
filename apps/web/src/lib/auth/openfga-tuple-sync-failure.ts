import { logAuditEvent } from '@/lib/compliance/audit/audit-logger'

interface OpenFgaTupleSyncFailureInput {
  actorId: string
  tenantId: string
  patientId?: string
  resourceType: 'patient' | 'appointment'
  resourceId: string
  syncOperation: 'patient_graph_replace' | 'appointment_graph_replace'
  error: unknown
}

function toFailureReason(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message
  }

  return 'openfga_tuple_sync_failed'
}

export async function recordOpenFgaTupleSyncFailure(
  input: OpenFgaTupleSyncFailureInput
): Promise<void> {
  try {
    await logAuditEvent({
      event_type: 'data_access',
      actor_id: input.actorId,
      actor_type: 'user',
      tenant_id: input.tenantId,
      patient_id: input.patientId,
      resource_type: input.resourceType,
      resource_id: input.resourceId,
      action: 'openfga.tuple_sync_failed',
      reason: toFailureReason(input.error),
      metadata: {
        openfga_sync_operation: input.syncOperation,
        openfga_sync_repair_required: true,
        openfga_sync_resource_type: input.resourceType,
      },
    })
  } catch {
    // Tuple sync failure reporting must not widen the original mutation failure.
  }
}

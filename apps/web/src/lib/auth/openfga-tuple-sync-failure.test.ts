import { describe, expect, it, vi, beforeEach } from 'vitest'

const logAuditEventMock = vi.hoisted(() => vi.fn().mockResolvedValue(undefined))

vi.mock('@/lib/compliance/audit/audit-logger', () => ({
  logAuditEvent: logAuditEventMock,
}))

import { recordOpenFgaTupleSyncFailure } from '@/lib/auth/openfga-tuple-sync-failure'

describe('recordOpenFgaTupleSyncFailure', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('records a structured audit event for tuple sync failure', async () => {
    await recordOpenFgaTupleSyncFailure({
      actorId: 'user-1',
      tenantId: 'tenant-1',
      patientId: 'patient-1',
      resourceType: 'patient',
      resourceId: 'patient-1',
      syncOperation: 'patient_graph_replace',
      error: new Error('openfga_http_503'),
    })

    expect(logAuditEventMock).toHaveBeenCalledWith(
      expect.objectContaining({
        event_type: 'data_access',
        actor_id: 'user-1',
        actor_type: 'user',
        tenant_id: 'tenant-1',
        patient_id: 'patient-1',
        resource_type: 'patient',
        resource_id: 'patient-1',
        action: 'openfga.tuple_sync_failed',
        reason: 'openfga_http_503',
        metadata: expect.objectContaining({
          openfga_sync_operation: 'patient_graph_replace',
          openfga_sync_repair_required: true,
          openfga_sync_resource_type: 'patient',
        }),
      })
    )
  })

  it('keeps mutation paths non-blocking when audit logging rejects', async () => {
    logAuditEventMock.mockRejectedValueOnce(new Error('audit_down'))

    await expect(
      recordOpenFgaTupleSyncFailure({
        actorId: 'user-1',
        tenantId: 'tenant-1',
        resourceType: 'appointment',
        resourceId: 'appointment-1',
        syncOperation: 'appointment_graph_replace',
        error: new Error('openfga_timeout'),
      })
    ).resolves.toBeUndefined()
  })
})

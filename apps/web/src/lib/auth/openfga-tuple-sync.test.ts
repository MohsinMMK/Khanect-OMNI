import { describe, expect, it } from 'vitest'
import {
  buildAppointmentTupleKeys,
  buildPatientTupleKeys,
  buildTenantMembershipTupleKeys,
} from '@/lib/auth/openfga-tuple-sync'
import { diffTupleKeys } from '@/lib/auth/openfga-admin-client'

describe('openfga tuple sync builders', () => {
  it('builds tenant membership tuples from profile roles', () => {
    expect(
      buildTenantMembershipTupleKeys([
        { tenantId: 'tenant-1', userId: 'user-1', role: 'admin' },
        { tenantId: 'tenant-1', userId: 'user-2', role: 'provider' },
      ])
    ).toEqual([
      { user: 'user:user-1', relation: 'member', object: 'tenant:tenant-1' },
      { user: 'user:user-1', relation: 'admin', object: 'tenant:tenant-1' },
      { user: 'user:user-2', relation: 'member', object: 'tenant:tenant-1' },
      { user: 'user:user-2', relation: 'provider', object: 'tenant:tenant-1' },
    ])
  })

  it('builds patient tuples with tenant and assigned-provider edges', () => {
    expect(
      buildPatientTupleKeys({
        tenantId: 'tenant-1',
        patientId: 'patient-1',
        assignedProviderIds: ['provider-1', 'provider-2', 'provider-1'],
      })
    ).toEqual([
      { user: 'patient:patient-1', relation: 'tenant', object: 'tenant:tenant-1' },
      {
        user: 'user:provider-1',
        relation: 'assigned_provider',
        object: 'patient:patient-1',
      },
      {
        user: 'user:provider-2',
        relation: 'assigned_provider',
        object: 'patient:patient-1',
      },
    ])
  })

  it('builds appointment tuples with tenant, patient, and provider edges', () => {
    expect(
      buildAppointmentTupleKeys({
        tenantId: 'tenant-1',
        appointmentId: 'appointment-1',
        patientId: 'patient-1',
        assignedProviderId: 'provider-9',
      })
    ).toEqual([
      {
        user: 'appointment:appointment-1',
        relation: 'tenant',
        object: 'tenant:tenant-1',
      },
      {
        user: 'patient:patient-1',
        relation: 'patient',
        object: 'appointment:appointment-1',
      },
      {
        user: 'user:provider-9',
        relation: 'assigned_provider',
        object: 'appointment:appointment-1',
      },
    ])
  })

  it('computes tuple writes and deletes for object replacement', () => {
    expect(
      diffTupleKeys(
        [
          { user: 'patient:patient-1', relation: 'tenant', object: 'tenant:tenant-1' },
          {
            user: 'user:provider-legacy',
            relation: 'assigned_provider',
            object: 'patient:patient-1',
          },
        ],
        buildPatientTupleKeys({
          tenantId: 'tenant-1',
          patientId: 'patient-1',
          assignedProviderIds: ['provider-current'],
        })
      )
    ).toEqual({
      writes: [
        {
          user: 'user:provider-current',
          relation: 'assigned_provider',
          object: 'patient:patient-1',
        },
      ],
      deletes: [
        {
          user: 'user:provider-legacy',
          relation: 'assigned_provider',
          object: 'patient:patient-1',
        },
      ],
    })
  })
})

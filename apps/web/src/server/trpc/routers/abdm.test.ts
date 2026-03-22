import { describe, expect, it } from 'vitest'
import { abdmRouter } from './abdm'

const baseContext = {
  userId: '2f3c5f0e-0f52-4d2d-89f4-0e11389f2c75',
  tenantId: 'b123c86e-7251-43aa-b159-13d3c6e32f32',
  role: 'staff',
  isSuperAdmin: false,
  supabase: {},
}

describe('abdmRouter contract', () => {
  it('exposes staged staff-only linking and consent actions', async () => {
    const caller = abdmRouter.createCaller(baseContext as never)

    expect(caller.linking.discoverAuthModes).toBeTypeOf('function')
    expect(caller.linking.initiateOtp).toBeTypeOf('function')
    expect(caller.linking.submitOtp).toBeTypeOf('function')
    expect(caller.linking.confirmLink).toBeTypeOf('function')
    expect(caller.status.getPatientStatus).toBeTypeOf('function')
    expect(caller.consent.create).toBeTypeOf('function')
    expect(caller.consent.poll).toBeTypeOf('function')
    expect(caller.consent.list).toBeTypeOf('function')
    expect(caller.consent.revoke).toBeTypeOf('function')
  })

  it('rejects patient-side consent creation from the contract', async () => {
    const caller = abdmRouter.createCaller({
      ...baseContext,
      role: 'patient',
    } as never)

    expect('patient' in caller).toBe(false)
    await expect(
      caller.consent.create({
        patient_id: '18f32f8d-585e-42b6-b1d6-f357ef188401',
        purpose: 'treatment',
        purpose_description: 'Allow ABDM record sharing for clinical review',
        data_categories: ['clinical'],
        access_level: 'read',
        valid_until: new Date().toISOString(),
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' })
  })
})

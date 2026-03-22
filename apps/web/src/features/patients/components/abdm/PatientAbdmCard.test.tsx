import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { AbdmPatientStatus } from '@khanect/api-client'
import { PatientHeader } from '@/features/patients/components/PatientHeader'
import { PatientAbdmCard } from './PatientAbdmCard'

vi.mock('@/components/ui/tabs', () => ({
  TabsList: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  TabsTrigger: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}))

const linkedStatus: AbdmPatientStatus = {
  patient_id: '18f32f8d-585e-42b6-b1d6-f357ef188401',
  status: 'consent_pending',
  abha_number: '123412341234',
  abha_address: '123412341234@sbx',
  consent_status: 'REQUESTED',
  link_transaction: {
    transaction_id: 'txn-123',
    abha_number: '123412341234',
    auth_modes: ['MOBILE_OTP'],
    selected_auth_mode: 'MOBILE_OTP',
    status: 'linked',
    link_reference: 'linkref-txn-123',
  },
}

describe('PatientAbdmCard', () => {
  it('renders the patient-detail ABDM hub with staff actions and patient continue link', () => {
    render(
      <PatientAbdmCard
        patientId="18f32f8d-585e-42b6-b1d6-f357ef188401"
        status={linkedStatus}
        consentRequest={{
          id: 'a14a7e15-08cc-4982-b8aa-d3bd1b1b457d',
          request_id: 'req-123',
          status: 'REQUESTED',
          purpose_text: 'Share lab history with the attending provider',
          hi_types: ['clinical', 'diagnostic'],
          valid_until: '2026-03-25T10:30:00.000Z',
        }}
      />,
    )

    expect(screen.getByText('ABDM consent and records')).toBeInTheDocument()
    expect(screen.getAllByText('Consent pending').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Share lab history with the attending provider')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Create consent request' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Poll ABDM status' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Revoke current request' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Continue patient approval' })).toHaveAttribute(
      'href',
      '/consent/a14a7e15-08cc-4982-b8aa-d3bd1b1b457d',
    )
  })

  it('renders explicit ABDM indicators in the patient header from the shared status model', () => {
    render(<PatientHeader name="Asha Rao" id="PAT-1001" status="In progress" abdmStatus={linkedStatus} />)

    expect(screen.getByText(/ABDM/)).toBeInTheDocument()
    expect(screen.getByText(/Consent pending/)).toBeInTheDocument()
    expect(screen.getByText('ABHA linked')).toBeInTheDocument()
  })
})

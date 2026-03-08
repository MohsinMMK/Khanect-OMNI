import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DashboardPageClient } from './DashboardPageClient'

vi.mock('@/features/auth/context/TenantContext', () => ({
  useTenant: () => ({
    profile: { is_super_admin: false },
    isLoading: false,
  }),
}))

vi.mock('./GreetingHeader', () => ({
  GreetingHeader: () => <div>Greeting Header</div>,
}))

vi.mock('./StatsBentoCards', () => ({
  StatsBentoCards: () => <div>Stats Bento Cards</div>,
}))

vi.mock('./PatientList', () => {
  const patients = [
    {
      id: 'patient-1',
      name: 'Patient One',
      patientId: 'PT-1',
      age: 30,
      gender: 'Male',
      visitType: 'Emergency Visit',
      time: '09:00 AM',
      priority: 'high',
      conditions: ['Fever'],
    },
    {
      id: 'patient-2',
      name: 'Patient Two',
      patientId: 'PT-2',
      age: 42,
      gender: 'Female',
      visitType: 'Routine Check-Up',
      time: '09:30 AM',
      priority: 'low',
      conditions: ['Headache'],
    },
  ]

  return {
    patients,
    visitTypeConfig: {
      'Emergency Visit': { selectedBg: 'bg-emergency' },
      'Routine Check-Up': { selectedBg: 'bg-routine' },
    },
    PatientList: ({
      onSelectPatient,
      selectedPatientId,
    }: {
      onSelectPatient?: (patient: (typeof patients)[number]) => void
      selectedPatientId?: string
    }) => (
      <div>
        <div data-testid="selected-patient-id">{selectedPatientId}</div>
        {patients.map((patient) => (
          <button
            key={patient.id}
            type="button"
            onClick={() => onSelectPatient?.(patient)}
          >
            {patient.name}
          </button>
        ))}
      </div>
    ),
  }
})

vi.mock('./VisitDetails', () => ({
  VisitDetails: ({
    patient,
  }: {
    patient: { id: string } | null
  }) => <div data-testid="visit-details-patient">{patient?.id ?? 'none'}</div>,
}))

describe('DashboardPageClient', () => {
  it('defaults the selected patient to the first patient', () => {
    render(<DashboardPageClient />)

    expect(screen.queryByText('Stats Bento Cards')).not.toBeInTheDocument()
    expect(screen.getByTestId('visit-details-patient')).toHaveTextContent('patient-1')
    expect(screen.getByTestId('selected-patient-id')).toHaveTextContent('patient-1')
  })

  it('updates the selected patient when the list selection changes', () => {
    render(<DashboardPageClient />)

    fireEvent.click(screen.getByRole('button', { name: 'Patient Two' }))

    expect(screen.getByTestId('visit-details-patient')).toHaveTextContent('patient-2')
    expect(screen.getByTestId('selected-patient-id')).toHaveTextContent('patient-2')
  })
})

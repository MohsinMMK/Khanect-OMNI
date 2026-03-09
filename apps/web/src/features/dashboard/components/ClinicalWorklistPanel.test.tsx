import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ClinicalWorklistPanel } from './ClinicalWorklistPanel'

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
    profileHref,
  }: {
    patient: { id: string } | null
    profileHref?: string
  }) => <div data-testid="visit-details-patient">{patient?.id ?? 'none'}::{profileHref ?? 'none'}</div>,
}))

describe('ClinicalWorklistPanel', () => {
  it('defaults the selected patient to the first patient', () => {
    render(<ClinicalWorklistPanel />)

    expect(screen.getByTestId('visit-details-patient')).toHaveTextContent('patient-1::/patients/patient-1')
    expect(screen.getByTestId('selected-patient-id')).toHaveTextContent('patient-1')
  })

  it('updates the selected patient when the list selection changes', () => {
    render(<ClinicalWorklistPanel />)

    fireEvent.click(screen.getByRole('button', { name: 'Patient Two' }))

    expect(screen.getByTestId('visit-details-patient')).toHaveTextContent('patient-2::/patients/patient-2')
    expect(screen.getByTestId('selected-patient-id')).toHaveTextContent('patient-2')
  })

  it('builds provider profile links from the supplied base path', () => {
    render(<ClinicalWorklistPanel patientProfileBasePath="/provider/patients" />)

    fireEvent.click(screen.getByRole('button', { name: 'Patient Two' }))

    expect(screen.getByTestId('visit-details-patient')).toHaveTextContent('patient-2::/provider/patients/patient-2')
  })
})

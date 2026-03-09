import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { VisitDetails } from './VisitDetails'

const patient = {
  id: 'patient-42',
  name: 'Anita Rao',
  patientId: 'PT-42',
  age: 39,
  gender: 'Female' as const,
  visitType: 'Routine Check-Up',
  time: '10:30 AM',
  conditions: ['Follow-up'],
}

describe('VisitDetails', () => {
  it('supports a custom patient profile href', () => {
    render(
      <VisitDetails
        patient={patient}
        profileHref={`/provider/patients/${patient.id}`}
      />,
    )

    expect(screen.getByRole('link', { name: 'View Full Profile' })).toHaveAttribute(
      'href',
      `/provider/patients/${patient.id}`,
    )
  })
})

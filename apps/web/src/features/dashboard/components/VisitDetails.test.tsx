import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { VisitDetails } from './VisitDetails'

// Prevent dynamic import('gsap') from leaving a pending fetch after the worker closes
vi.mock('gsap', () => ({
  default: {
    context: () => ({ revert: () => {} }),
    timeline: () => ({ fromTo: () => ({ fromTo: () => ({}) }) }),
  },
}))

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

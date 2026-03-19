import type { ButtonHTMLAttributes } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ProviderClinicalCopilotSidebar } from './ProviderClinicalCopilotSidebar'

vi.mock('@/components/ui/button', () => ({
  Button: ({ children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button type="button" {...props}>
      {children}
    </button>
  ),
}))

describe('ProviderClinicalCopilotSidebar', () => {
  it('renders the preloaded patient context and suggested tasks', () => {
    render(
      <ProviderClinicalCopilotSidebar
        context={{
          source: 'worklist',
          patientId: 'PT-204',
          patientName: 'Asha Mehta',
          visitLabel: 'Observation follow-up - 11:30 AM',
          priority: 'high',
          conditions: ['Chest pain', 'Dizziness'],
          summary: 'Review active complaints, latest vitals, and recent follow-up notes before responding.',
        }}
        onClose={() => {}}
      />,
    )

    expect(screen.getByTestId('provider-clinical-copilot-sidebar')).toBeInTheDocument()
    expect(screen.getByTestId('provider-clinical-copilot-patient')).toHaveTextContent('Asha Mehta')
    expect(screen.getByTestId('provider-clinical-copilot-patient')).toHaveTextContent('PT-204')
    expect(screen.getByText('Chest pain')).toBeInTheDocument()
    expect(screen.getByText('Dizziness')).toBeInTheDocument()
    expect(screen.getByText(/Summarize the active visit/)).toBeInTheDocument()
  })

  it('calls onClose when the close button is pressed', () => {
    const onClose = vi.fn()

    render(
      <ProviderClinicalCopilotSidebar
        context={{
          source: 'patient-detail',
          patientName: 'Asha Mehta',
        }}
        onClose={onClose}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Close clinical copilot' }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

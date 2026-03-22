import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PatientConsentApprovalPage } from './PatientConsentApprovalPage'

const useQueryMock = vi.fn()
const mutateAsyncMock = vi.fn()

vi.mock('@/lib/trpc/react', () => ({
  trpc: {
    abdm: {
      consent: {
        patientView: {
          useQuery: (...args: unknown[]) => useQueryMock(...args),
        },
        patientApprove: {
          useMutation: () => ({
            mutateAsync: mutateAsyncMock,
            isPending: false,
          }),
        },
      },
    },
  },
}))

describe('PatientConsentApprovalPage', () => {
  beforeEach(() => {
    useQueryMock.mockReset()
    mutateAsyncMock.mockReset()

    useQueryMock.mockReturnValue({
      data: {
        id: 'a14a7e15-08cc-4982-b8aa-d3bd1b1b457d',
        request_id: 'req-123',
        status: 'REQUESTED',
        patient_display_name: 'Asha Rao',
        purpose_text: 'Share lab history with the attending provider',
        hi_types: ['clinical', 'diagnostic'],
        valid_from: '2026-03-22T08:00:00.000Z',
        valid_until: '2026-03-25T10:30:00.000Z',
      },
      isLoading: false,
      error: null,
    })
    mutateAsyncMock.mockResolvedValue({
      success: true,
      status: 'GRANTED',
    })
  })

  it('loads one consent request, renders request details, and approves that request', async () => {
    render(<PatientConsentApprovalPage consentId="a14a7e15-08cc-4982-b8aa-d3bd1b1b457d" />)

    expect(useQueryMock).toHaveBeenCalledWith({ id: 'a14a7e15-08cc-4982-b8aa-d3bd1b1b457d' })
    expect(screen.getByText('Review ABDM consent')).toBeInTheDocument()
    expect(screen.getByText('Asha Rao')).toBeInTheDocument()
    expect(screen.getByText('Share lab history with the attending provider')).toBeInTheDocument()
    expect(screen.getByText('diagnostic')).toBeInTheDocument()
    expect(screen.getByText('Requested')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Approve consent request' }))

    await waitFor(() => {
      expect(mutateAsyncMock).toHaveBeenCalledWith({
        id: 'a14a7e15-08cc-4982-b8aa-d3bd1b1b457d',
      })
    })
  })
})

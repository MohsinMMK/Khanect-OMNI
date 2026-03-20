/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getPatientBillingSummary } from './service'

// Mock dependencies
vi.mock('@/lib/auth/openfga', () => ({
  authorizeAccess: vi.fn(),
}))

vi.mock('@/lib/compliance/audit/audit-logger', () => ({
  logAuditEvent: vi.fn(),
}))

import { authorizeAccess } from '@/lib/auth/openfga'
import { logAuditEvent } from '@/lib/compliance/audit/audit-logger'

describe('getPatientBillingSummary', () => {
  const mockTenantId = 'tenant-123'
  const mockUserId = 'user-456'
  const mockRole = 'patient'
  const mockPatientId = 'patient-789'

  beforeEach(() => {
    vi.clearAllMocks()
  })

  function createMockSupabase(patientData: Record<string, unknown>, invoicesData: Record<string, unknown>[], paymentsData: Record<string, unknown>[]) {
    // Create a mock query builder chain
    const mockSingle = vi.fn().mockResolvedValue({ data: patientData, error: null })

    const mockOrder = vi.fn()
      .mockResolvedValueOnce({ data: invoicesData, error: null })
      .mockResolvedValueOnce({ data: paymentsData, error: null })

    const mockEq2 = vi.fn().mockReturnValue({ order: mockOrder })
    const mockEq1 = vi.fn().mockReturnValue({ eq: mockEq2 })
    const mockSelect = vi.fn().mockReturnValue({ eq: mockEq1 })

    const mockPatientEq2 = vi.fn().mockReturnValue({ single: mockSingle })
    const mockPatientEq1 = vi.fn().mockReturnValue({ eq: mockPatientEq2 })
    const mockPatientSelect = vi.fn().mockReturnValue({ eq: mockPatientEq1 })

    const mockFrom = vi.fn().mockImplementation((table: string) => {
      if (table === 'patients') {
        return { select: mockPatientSelect }
      }
      return { select: mockSelect }
    })

    return { from: mockFrom }
  }

  it('should return billing summary for self-read', async () => {
    vi.mocked(authorizeAccess).mockResolvedValue({ allowed: true } as any)

    const mockPatientData = { id: mockPatientId, first_name: 'John', last_name: 'Doe' }
    const mockInvoices = [
      {
        id: 'inv-1',
        invoice_number: 'INV-2024-0001',
        invoice_date: '2024-01-15',
        due_date: '2024-02-15',
        total_amount: 50000,
        amount_paid: 30000,
        balance_due: 20000,
        status: 'partial',
        currency: 'INR',
      },
      {
        id: 'inv-2',
        invoice_number: 'INV-2024-0002',
        invoice_date: '2024-02-01',
        due_date: '2024-03-01',
        total_amount: 25000,
        amount_paid: 25000,
        balance_due: 0,
        status: 'paid',
        currency: 'INR',
      },
    ]
    const mockPayments = [
      { id: 'pay-1', amount: 30000, method: 'upi', payment_date: '2024-01-20', status: 'completed' },
      { id: 'pay-2', amount: 25000, method: 'card', payment_date: '2024-02-05', status: 'completed' },
    ]

    const mockSupabase = createMockSupabase(mockPatientData, mockInvoices, mockPayments)

    const result = await getPatientBillingSummary(
      mockSupabase as any,
      mockTenantId,
      mockUserId,
      mockRole,
      mockPatientId,
      mockPatientId
    )

    expect(result.data).toBeDefined()
    expect(result.data.patient_id).toBe(mockPatientId)
    expect(result.data.display_name).toBe('John Doe')
    expect(result.data.invoices).toHaveLength(2)
    expect(result.data.payments).toHaveLength(2)
    expect(result.data.current_balance).toBe(20000)
    expect(result.data.total_invoiced).toBe(75000)
    expect(result.data.total_paid).toBe(55000)
    expect(result.data.summary).toContain('John Doe')
    expect(result.data.disclaimer).toBeDefined()
    expect(logAuditEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        event_type: 'data_access',
        actor_id: mockUserId,
        resource_type: 'patient_billing_summary',
        action: 'read',
      })
    )
  })

  it('should block access to other patients billing', async () => {
    const otherPatientId = 'patient-other'

    await expect(
      getPatientBillingSummary(
        {} as any,
        mockTenantId,
        mockUserId,
        mockRole,
        mockPatientId,
        otherPatientId
      )
    ).rejects.toThrow('FORBIDDEN:Billing access is limited to your own records')

    expect(authorizeAccess).not.toHaveBeenCalled()
  })

  it('should block access when selfPatientId is null', async () => {
    await expect(
      getPatientBillingSummary(
        {} as any,
        mockTenantId,
        mockUserId,
        mockRole,
        null,
        mockPatientId
      )
    ).rejects.toThrow('FORBIDDEN:Billing access is limited to your own records')
  })

  it('should throw when authorization is denied', async () => {
    vi.mocked(authorizeAccess).mockResolvedValue({ allowed: false } as any)

    const mockSupabase = createMockSupabase(
      { id: mockPatientId, first_name: 'John', last_name: 'Doe' },
      [],
      []
    )

    await expect(
      getPatientBillingSummary(
        mockSupabase as any,
        mockTenantId,
        mockUserId,
        mockRole,
        mockPatientId,
        mockPatientId
      )
    ).rejects.toThrow('FORBIDDEN:Access denied by authorization policy')
  })

  it('should handle empty invoices and payments', async () => {
    vi.mocked(authorizeAccess).mockResolvedValue({ allowed: true } as any)

    const mockSupabase = createMockSupabase(
      { id: mockPatientId, first_name: 'Jane', last_name: 'Smith' },
      [],
      []
    )

    const result = await getPatientBillingSummary(
      mockSupabase as any,
      mockTenantId,
      mockUserId,
      mockRole,
      mockPatientId,
      mockPatientId
    )

    expect(result.data.invoices).toHaveLength(0)
    expect(result.data.payments).toHaveLength(0)
    expect(result.data.current_balance).toBe(0)
    expect(result.data.total_invoiced).toBe(0)
    expect(result.data.total_paid).toBe(0)
  })
})

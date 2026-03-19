import { getPatientBillingSummary } from './service';
import { mobilePatientTrpcClient } from '../trpc/client';
import { describe, expect, it, vi, beforeEach } from 'vitest';

vi.mock('../trpc/client', () => ({
  mobilePatientTrpcClient: {
    mobile: {
      patients: {
        billingSummary: {
          query: vi.fn(),
        },
      },
    },
  },
}));

describe('getPatientBillingSummary', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('throws an error if patientId is not provided', async () => {
    await expect(getPatientBillingSummary('')).rejects.toThrow('Patient ID is required');
  });

  it('fetches billing summary successfully', async () => {
    const mockData = {
      patient_id: '123',
      display_name: 'John Doe',
      current_balance: 1000,
      total_invoiced: 2000,
      total_paid: 1000,
      invoices: [],
      payments: [],
      summary: 'Summary',
      disclaimer: 'Disclaimer'
    };

    vi.mocked(mobilePatientTrpcClient.mobile.patients.billingSummary.query).mockResolvedValue({
      data: mockData,
    });

    const result = await getPatientBillingSummary('123');

    expect(mobilePatientTrpcClient.mobile.patients.billingSummary.query).toHaveBeenCalledWith({
      id: '123',
    });
    expect(result).toEqual(mockData);
  });

  it('handles errors from tRPC client', async () => {
    vi.mocked(mobilePatientTrpcClient.mobile.patients.billingSummary.query).mockRejectedValue(
      new Error('Network error')
    );

    await expect(getPatientBillingSummary('123')).rejects.toThrow('Network error');
  });
});
import { getPatientComplianceSummary } from './service';
import { mobilePatientTrpcClient } from '../trpc/client';
import { describe, expect, it, vi, beforeEach } from 'vitest';

vi.mock('../trpc/client', () => ({
  mobilePatientTrpcClient: {
    mobile: {
      compliance: {
        summary: {
          query: vi.fn(),
        },
      },
    },
  },
}));

describe('getPatientComplianceSummary', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('throws an error if patientId is not provided', async () => {
    await expect(getPatientComplianceSummary('')).rejects.toThrow('Patient ID is required');
  });

  it('fetches compliance summary successfully', async () => {
    const mockData = {
      patient_id: '123',
      consent: { patient_id: '123', status: 'granted' as const },
      dpdp: { retention_compliant: true, access_logs_available: true, overall_status: 'compliant' as const },
      abdm: { health_id_linked: true, fhir_compliant: true, consent_manager_status: 'active' as const },
      generated_at: new Date().toISOString(),
    };

    vi.mocked(mobilePatientTrpcClient.mobile.compliance.summary.query).mockResolvedValue({
      data: mockData,
    });

    const result = await getPatientComplianceSummary('123');

    expect(mobilePatientTrpcClient.mobile.compliance.summary.query).toHaveBeenCalledWith({
      patient_id: '123',
    });
    expect(result).toEqual(mockData);
  });

  it('handles errors from tRPC client', async () => {
    vi.mocked(mobilePatientTrpcClient.mobile.compliance.summary.query).mockRejectedValue(
      new Error('Network error')
    );

    await expect(getPatientComplianceSummary('123')).rejects.toThrow('Network error');
  });
});
import { mobilePatientTrpcClient } from '../trpc/client'
import type { 
  PatientComplianceSummary, 
  ConsentStatus, 
  DPDPCompliance, 
  ABDMStatus 
} from '@khanect/api-client'

export async function getPatientComplianceSummary(
  patientId: string
): Promise<PatientComplianceSummary> {
  if (!patientId) {
    throw new Error('Patient ID is required')
  }

  try {
    const result = await mobilePatientTrpcClient.mobile.compliance.summary.query({
      patient_id: patientId,
    })
    return result.data
  } catch (error) {
    // Basic error handling matching web patterns
    throw error
  }
}

export type { 
  PatientComplianceSummary as ComplianceSummary, 
  ConsentStatus, 
  DPDPCompliance as DPDPStatus, 
  ABDMStatus 
}
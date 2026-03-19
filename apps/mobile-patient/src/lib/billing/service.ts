import { mobilePatientTrpcClient } from '../trpc/client'
import type { MobilePatientBillingSummaryResponse } from '@khanect/api-client'

export type BillingSummary = MobilePatientBillingSummaryResponse['data']
export type Invoice = BillingSummary['invoices'][0]
export type Payment = BillingSummary['payments'][0]

export async function getPatientBillingSummary(
  patientId: string
): Promise<BillingSummary> {
  if (!patientId) {
    throw new Error('Patient ID is required')
  }

  try {
    const result = await mobilePatientTrpcClient.mobile.patients.billingSummary.query({
      id: patientId,
    })
    return result.data
  } catch (error) {
    throw error
  }
}
import type { MobileScanResult as RemoteScanResult } from '@khanect/api-client';
import { mobileStaffTrpcClient } from '../trpc/client';
import { type ScanResult, toOptionalString } from './types';

function normalizeScanResult(result: RemoteScanResult): ScanResult {
  return {
    patient: {
      id: result.patient.id,
      first_name: result.patient.first_name,
      last_name: result.patient.last_name,
      date_of_birth: toOptionalString(result.patient.date_of_birth),
      blood_group: toOptionalString(result.patient.blood_group),
      allergies: toOptionalString(result.patient.allergies),
      phone: toOptionalString(result.patient.phone),
    },
    currentBed: result.currentBed ?? null,
  };
}

// TODO(Phase 10 Wave 2): queueOfflineError for scanBarcode on network failure
export async function scanBarcode(barcodeData: string): Promise<ScanResult> {
  const result = await mobileStaffTrpcClient.mobile.scan.lookup.mutate({ barcode: barcodeData });
  return normalizeScanResult(result.data);
}
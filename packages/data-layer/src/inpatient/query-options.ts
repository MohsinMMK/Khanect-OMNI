import { mutationOptions } from '@tanstack/react-query'
import { inpatientKeys } from '../query/keys.js'
import type { DataLayerRuntime } from '../runtime/types.js'
import type {
  AdmitPatientInput,
  DischargePatientInput,
  UpdateBedStatusInput,
} from '../contracts/inpatient.js'

export function admitPatientMutationOptions(runtime: DataLayerRuntime) {
  return mutationOptions({
    mutationKey: inpatientKeys.admit(),
    mutationFn: (input: AdmitPatientInput) => runtime.inpatient.admit(input),
  })
}

export function dischargePatientMutationOptions(runtime: DataLayerRuntime) {
  return mutationOptions({
    mutationKey: inpatientKeys.discharge(),
    mutationFn: (input: DischargePatientInput) => runtime.inpatient.discharge(input),
  })
}

export function updateBedStatusMutationOptions(runtime: DataLayerRuntime) {
  return mutationOptions({
    mutationFn: (input: UpdateBedStatusInput) => runtime.inpatient.updateBedStatus(input),
  })
}

import { useMutation } from '@tanstack/react-query'
import type { DataLayerRuntime } from '../runtime/types.js'
import {
  admitPatientMutationOptions,
  dischargePatientMutationOptions,
  updateBedStatusMutationOptions,
} from './query-options.js'

export function useAdmitPatientMutation(runtime: DataLayerRuntime) {
  return useMutation(admitPatientMutationOptions(runtime))
}

export function useDischargePatientMutation(runtime: DataLayerRuntime) {
  return useMutation(dischargePatientMutationOptions(runtime))
}

export function useUpdateBedStatusMutation(runtime: DataLayerRuntime) {
  return useMutation(updateBedStatusMutationOptions(runtime))
}

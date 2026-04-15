import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { DataLayerRuntime } from '../runtime/types.js'
import {
  admitPatientMutationOptions,
  dischargePatientMutationOptions,
  updateBedStatusMutationOptions,
} from './query-options.js'
import { inpatientKeys, wardsKeys, patientKeys } from '../query/keys.js'

export function useAdmitPatientMutation(runtime: DataLayerRuntime) {
  const queryClient = useQueryClient()
  return useMutation({
    ...admitPatientMutationOptions(runtime),
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({ queryKey: inpatientKeys.all })
      await queryClient.invalidateQueries({ queryKey: wardsKeys.all })
      if (variables.patientId) {
        await queryClient.invalidateQueries({ queryKey: patientKeys.detail(variables.patientId) })
      }
    },
  })
}

export function useDischargePatientMutation(runtime: DataLayerRuntime) {
  const queryClient = useQueryClient()
  return useMutation({
    ...dischargePatientMutationOptions(runtime),
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({ queryKey: inpatientKeys.all })
      await queryClient.invalidateQueries({ queryKey: wardsKeys.all })
      if (variables.patientId) {
        await queryClient.invalidateQueries({ queryKey: patientKeys.detail(variables.patientId) })
      }
    },
  })
}

export function useUpdateBedStatusMutation(runtime: DataLayerRuntime) {
  const queryClient = useQueryClient()
  return useMutation({
    ...updateBedStatusMutationOptions(runtime),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: inpatientKeys.all })
      await queryClient.invalidateQueries({ queryKey: wardsKeys.all })
    },
  })
}

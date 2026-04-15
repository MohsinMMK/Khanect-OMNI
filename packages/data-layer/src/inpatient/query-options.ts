import { mutationOptions, queryOptions } from '@tanstack/react-query'
import { inpatientKeys } from '../query/keys.js'
import type { DataLayerRuntime } from '../runtime/types.js'
import type {
  AdmitPatientInput,
  DischargePatientInput,
  UpdateBedStatusInput,
} from '../contracts/inpatient.js'
import type { WardsListInput, WardsListResponse, WardBed } from '../contracts/wards.js'

export function inpatientWardsQueryOptions(runtime: DataLayerRuntime, input?: WardsListInput) {
  return queryOptions<WardsListResponse>({
    queryKey: inpatientKeys.wards(),
    queryFn: () => runtime.wards.list(input),
    staleTime: 30_000,
  })
}

export function bedDetailQueryOptions(runtime: DataLayerRuntime, bedId: string) {
  return queryOptions<WardBed | null>({
    queryKey: inpatientKeys.bed(bedId),
    queryFn: async () => {
      const wards = await runtime.wards.list()
      for (const ward of wards.data) {
        const bed = ward.beds.find((b) => b.id === bedId)
        if (bed) return bed
      }
      return null
    },
    staleTime: 10_000,
    enabled: !!bedId,
  })
}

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

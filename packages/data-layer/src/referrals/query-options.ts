/**
 * TanStack Query option builders for the referrals domain.
 */

import { queryOptions, mutationOptions } from '@tanstack/react-query'
import type {
  CreateReferralInput,
  UpdateReferralStatusInput,
  ReferralListResponse,
  ReferralDetail,
  NetworkHospitalListResponse,
} from '../contracts/referrals.js'
import type { DataLayerRuntime } from '../runtime/types.js'

export const referralKeys = {
  all: ['referrals'] as const,
  lists: (direction?: string) => [...referralKeys.all, 'list', direction] as const,
  detail: (id: string) => [...referralKeys.all, 'detail', id] as const,
  network: ['network', 'hospitals'] as const,
}

export function referralListQueryOptions(
  runtime: DataLayerRuntime,
  direction?: string
) {
  return queryOptions({
    queryKey: referralKeys.lists(direction),
    queryFn: () => runtime.referrals.list(direction),
  })
}

export function referralDetailQueryOptions(
  runtime: DataLayerRuntime,
  id: string
) {
  return queryOptions({
    queryKey: referralKeys.detail(id),
    queryFn: () => runtime.referrals.get(id),
  })
}

export function networkHospitalsQueryOptions(
  runtime: DataLayerRuntime
) {
  return queryOptions({
    queryKey: referralKeys.network,
    queryFn: () => runtime.network.listHospitals(),
  })
}

export function createReferralMutationOptions(
  runtime: DataLayerRuntime
) {
  return mutationOptions({
    mutationFn: (input: CreateReferralInput) => runtime.referrals.create(input),
  })
}

export function updateReferralStatusMutationOptions(
  runtime: DataLayerRuntime
) {
  return mutationOptions({
    mutationFn: ({ id, input }: { id: string; input: UpdateReferralStatusInput }) =>
      runtime.referrals.updateStatus(id, input),
  })
}

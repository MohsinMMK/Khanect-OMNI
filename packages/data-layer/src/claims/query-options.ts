/**
 * TanStack Query option builders for the claims domain.
 */

import { queryOptions, mutationOptions } from '@tanstack/react-query'
import type {
  ClaimListCriteria,
  CreateInsuranceClaimInput,
  UpdateInsuranceClaimInput,
  UpdateClaimStatusInput,
  UploadClaimDocumentInput,
} from '../contracts/claims.js'
import type { DataLayerRuntime } from '../runtime/types.js'

export const claimKeys = {
  all: ['claims'] as const,
  lists: (criteria?: ClaimListCriteria) => [...claimKeys.all, 'list', criteria] as const,
  detail: (id: string) => [...claimKeys.all, 'detail', id] as const,
}

export function claimListQueryOptions(
  runtime: DataLayerRuntime,
  criteria?: ClaimListCriteria,
) {
  return queryOptions({
    queryKey: claimKeys.lists(criteria),
    queryFn: () => runtime.claims.list(criteria),
  })
}

export function claimDetailQueryOptions(
  runtime: DataLayerRuntime,
  id: string,
) {
  return queryOptions({
    queryKey: claimKeys.detail(id),
    queryFn: () => runtime.claims.get(id),
  })
}

export function createClaimMutationOptions(runtime: DataLayerRuntime) {
  return mutationOptions({
    mutationFn: (input: CreateInsuranceClaimInput) => runtime.claims.create(input),
  })
}

export function updateClaimMutationOptions(runtime: DataLayerRuntime) {
  return mutationOptions({
    mutationFn: ({ id, input }: { id: string; input: UpdateInsuranceClaimInput }) =>
      runtime.claims.update(id, input),
  })
}

export function updateClaimStatusMutationOptions(runtime: DataLayerRuntime) {
  return mutationOptions({
    mutationFn: ({ id, input }: { id: string; input: UpdateClaimStatusInput }) =>
      runtime.claims.updateStatus(id, input),
  })
}

export function uploadClaimDocumentMutationOptions(runtime: DataLayerRuntime) {
  return mutationOptions({
    mutationFn: ({ id, input }: { id: string; input: UploadClaimDocumentInput }) =>
      runtime.claims.uploadDocument(id, input),
  })
}

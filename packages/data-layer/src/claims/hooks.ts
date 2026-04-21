/**
 * Shared TanStack Query hooks for the claims domain.
 */

import { useSuspenseQuery, useMutation, type UseMutationResult } from '@tanstack/react-query'
import type {
  CreateInsuranceClaimInput,
  UpdateInsuranceClaimInput,
  UpdateClaimStatusInput,
  UploadClaimDocumentInput,
  InsuranceClaim,
  ClaimDocument,
  ClaimListCriteria,
} from '../contracts/claims.js'
import type { DataLayerRuntime } from '../runtime/types.js'
import {
  claimListQueryOptions,
  claimDetailQueryOptions,
  createClaimMutationOptions,
  updateClaimMutationOptions,
  updateClaimStatusMutationOptions,
  uploadClaimDocumentMutationOptions,
} from './query-options.js'

export function useClaimsList(runtime: DataLayerRuntime, criteria?: ClaimListCriteria) {
  return useSuspenseQuery(claimListQueryOptions(runtime, criteria))
}

export function useClaimDetail(runtime: DataLayerRuntime, id: string) {
  return useSuspenseQuery(claimDetailQueryOptions(runtime, id))
}

export function useCreateClaimMutation(
  runtime: DataLayerRuntime,
): UseMutationResult<InsuranceClaim, Error, CreateInsuranceClaimInput> {
  return useMutation(createClaimMutationOptions(runtime))
}

export function useUpdateClaimMutation(
  runtime: DataLayerRuntime,
): UseMutationResult<InsuranceClaim, Error, { id: string; input: UpdateInsuranceClaimInput }> {
  return useMutation(updateClaimMutationOptions(runtime))
}

export function useUpdateClaimStatusMutation(
  runtime: DataLayerRuntime,
): UseMutationResult<InsuranceClaim, Error, { id: string; input: UpdateClaimStatusInput }> {
  return useMutation(updateClaimStatusMutationOptions(runtime))
}

export function useUploadClaimDocumentMutation(
  runtime: DataLayerRuntime,
): UseMutationResult<ClaimDocument, Error, { id: string; input: UploadClaimDocumentInput }> {
  return useMutation(uploadClaimDocumentMutationOptions(runtime))
}

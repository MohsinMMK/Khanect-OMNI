/**
 * Shared TanStack Query hooks for the referrals domain.
 */

import { useSuspenseQuery, useMutation, type UseMutationResult } from '@tanstack/react-query'
import type {
  CreateReferralInput,
  UpdateReferralStatusInput,
  Referral,
  ReferralDetail,
  ReferralListResponse,
  NetworkHospitalListResponse,
} from '../contracts/referrals.js'
import type { DataLayerRuntime } from '../runtime/types.js'
import {
  referralListQueryOptions,
  referralDetailQueryOptions,
  networkHospitalsQueryOptions,
  createReferralMutationOptions,
  updateReferralStatusMutationOptions,
} from './query-options.js'

export function useReferrals(runtime: DataLayerRuntime, direction?: string) {
  return useSuspenseQuery(referralListQueryOptions(runtime, direction))
}

export function useReferralDetail(runtime: DataLayerRuntime, id: string) {
  return useSuspenseQuery(referralDetailQueryOptions(runtime, id))
}

export function useNetworkHospitals(runtime: DataLayerRuntime) {
  return useSuspenseQuery(networkHospitalsQueryOptions(runtime))
}

export function useCreateReferral(
  runtime: DataLayerRuntime,
): UseMutationResult<Referral, Error, CreateReferralInput> {
  return useMutation(createReferralMutationOptions(runtime))
}

export function useUpdateReferralStatus(
  runtime: DataLayerRuntime,
): UseMutationResult<Referral, Error, { id: string; input: UpdateReferralStatusInput }> {
  return useMutation(updateReferralStatusMutationOptions(runtime))
}

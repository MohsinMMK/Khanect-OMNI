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
import { useDataLayerRuntime } from '../runtime/hooks.js'
import {
  referralListQueryOptions,
  referralDetailQueryOptions,
  networkHospitalsQueryOptions,
  createReferralMutationOptions,
  updateReferralStatusMutationOptions,
} from './query-options.js'

export function useReferrals(direction?: string) {
  const runtime = useDataLayerRuntime()
  return useSuspenseQuery(referralListQueryOptions(runtime, direction))
}

export function useReferralDetail(id: string) {
  const runtime = useDataLayerRuntime()
  return useSuspenseQuery(referralDetailQueryOptions(runtime, id))
}

export function useNetworkHospitals() {
  const runtime = useDataLayerRuntime()
  return useSuspenseQuery(networkHospitalsQueryOptions(runtime))
}

export function useCreateReferral(): UseMutationResult<Referral, Error, CreateReferralInput> {
  const runtime = useDataLayerRuntime()
  return useMutation(createReferralMutationOptions(runtime))
}

export function useUpdateReferralStatus(): UseMutationResult<
  Referral,
  Error,
  { id: string; input: UpdateReferralStatusInput }
> {
  const runtime = useDataLayerRuntime()
  return useMutation(updateReferralStatusMutationOptions(runtime))
}

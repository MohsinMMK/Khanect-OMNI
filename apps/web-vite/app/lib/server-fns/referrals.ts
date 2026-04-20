/**
 * Referral TanStack Query options using server functions.
 */

import { queryOptions, mutationOptions } from "@tanstack/react-query";
import {
  listReferralsFn,
  getReferralFn,
  createReferralFn,
  updateReferralStatusFn,
  listNetworkHospitalsFn,
} from "./referrals";
import type { CreateReferralInput, UpdateReferralStatusInput } from "@khanect/data-layer";

export const referralKeys = {
  all: ["referrals"] as const,
  lists: (direction?: string) => [...referralKeys.all, "list", direction] as const,
  detail: (id: string) => [...referralKeys.all, "detail", id] as const,
  network: ["network", "hospitals"] as const,
};

export function referralListQueryOptions(direction?: string) {
  return queryOptions({
    queryKey: referralKeys.lists(direction),
    queryFn: () => listReferralsFn({ data: { direction } }),
  });
}

export function referralDetailQueryOptions(id: string) {
  return queryOptions({
    queryKey: referralKeys.detail(id),
    queryFn: () => getReferralFn({ data: { id } }),
  });
}

export function networkHospitalsQueryOptions() {
  return queryOptions({
    queryKey: referralKeys.network,
    queryFn: () => listNetworkHospitalsFn(),
  });
}

export function createReferralMutationOptions() {
  return mutationOptions({
    mutationFn: (input: CreateReferralInput) => createReferralFn({ data: input }),
  });
}

export function updateReferralStatusMutationOptions() {
  return mutationOptions({
    mutationFn: ({ id, input }: { id: string; input: UpdateReferralStatusInput }) =>
      updateReferralStatusFn({ data: { id, ...input } }),
  });
}

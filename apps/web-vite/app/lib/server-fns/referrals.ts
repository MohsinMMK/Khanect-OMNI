/**
 * Referral TanStack Query options using server functions.
 */

import { queryOptions, mutationOptions } from "@tanstack/react-query";
import {
  listReferrals,
  getReferral,
  createReferral,
  updateReferralStatus,
  listNetworkHospitals,
} from "../server/referrals-data";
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
    queryFn: () => listReferrals(direction),
  });
}

export function referralDetailQueryOptions(id: string) {
  return queryOptions({
    queryKey: referralKeys.detail(id),
    queryFn: () => getReferral(id),
  });
}

export function networkHospitalsQueryOptions() {
  return queryOptions({
    queryKey: referralKeys.network,
    queryFn: () => listNetworkHospitals(),
  });
}

export function createReferralMutationOptions() {
  return mutationOptions({
    mutationFn: (input: CreateReferralInput) => createReferral(input),
  });
}

export function updateReferralStatusMutationOptions() {
  return mutationOptions({
    mutationFn: ({ id, input }: { id: string; input: UpdateReferralStatusInput }) =>
      updateReferralStatus(id, input),
  });
}

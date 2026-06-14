/**
 * Tenant-safe Insurance/TPA server functions.
 *
 * These bridge existing Encore read APIs into TanStack Start server functions.
 */

import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { encoreFetch } from "@/lib/server/encore-fetch";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
} from "./middleware";

type ListResponse<T> = { data: T[] };

export interface InsuranceTPAPreauth {
  id: string;
  tpa_id: string;
  patient_id: string;
  preauth_number: string;
  policy_number?: string;
  requested_amount: number;
  approved_amount: number;
  treatment_type?: string;
  estimated_days?: number;
  doctor_name?: string;
  preauth_status: string;
  rejection_reason?: string;
  requested_date?: string;
  approved_date?: string;
  validity_end_date?: string;
  status: string;
}

export interface InsuranceTPAClaim {
  id: string;
  tpa_id: string;
  patient_id: string;
  claim_number: string;
  policy_number?: string;
  claim_type: string;
  claim_amount: number;
  approved_amount: number;
  paid_amount: number;
  claim_status: string;
  rejection_reason?: string;
  submitted_date?: string;
  settled_date?: string;
  status: string;
}

export interface InsuranceTPASettlement {
  id: string;
  tpa_id: string;
  claim_id: string;
  settlement_number?: string;
  billed_amount: number;
  approved_amount: number;
  tds_amount: number;
  net_payable: number;
  paid_amount: number;
  payment_date?: string;
  payment_mode?: string;
  utr_number?: string;
  reconciliation_status: string;
  status: string;
}

export interface InsuranceTPAReconciliation {
  id: string;
  tpa_id: string;
  reconciliation_period?: string;
  total_claims: number;
  total_billed: number;
  total_approved: number;
  total_paid: number;
  difference_amount: number;
  matched_count: number;
  mismatch_count: number;
  reconciliation_notes?: string;
  status: string;
}

const insuranceTPAReadMiddleware = [
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware({
    action: "insurance_tpa.read",
    getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
  }),
];

export const listInsuranceTPAPreauthServerFn = createServerFn({ method: "GET" })
  .middleware(insuranceTPAReadMiddleware)
  .handler(async (): Promise<ListResponse<InsuranceTPAPreauth>> => {
    return encoreFetch<ListResponse<InsuranceTPAPreauth>>("/inpatient/insurance-tpa-preauth");
  });

export const listInsuranceTPAClaimsServerFn = createServerFn({ method: "GET" })
  .middleware(insuranceTPAReadMiddleware)
  .handler(async (): Promise<ListResponse<InsuranceTPAClaim>> => {
    return encoreFetch<ListResponse<InsuranceTPAClaim>>("/inpatient/insurance-tpa-claims");
  });

export const listInsuranceTPASettlementsServerFn = createServerFn({ method: "GET" })
  .middleware(insuranceTPAReadMiddleware)
  .handler(async (): Promise<ListResponse<InsuranceTPASettlement>> => {
    return encoreFetch<ListResponse<InsuranceTPASettlement>>("/inpatient/insurance-tpa-settlements");
  });

export const listInsuranceTPAReconciliationServerFn = createServerFn({ method: "GET" })
  .middleware(insuranceTPAReadMiddleware)
  .handler(async (): Promise<ListResponse<InsuranceTPAReconciliation>> => {
    return encoreFetch<ListResponse<InsuranceTPAReconciliation>>(
      "/inpatient/insurance-tpa-reconciliation",
    );
  });

export const insuranceTPAKeys = {
  all: ["insurance-tpa"] as const,
  preauth: () => [...insuranceTPAKeys.all, "preauth"] as const,
  claims: () => [...insuranceTPAKeys.all, "claims"] as const,
  settlements: () => [...insuranceTPAKeys.all, "settlements"] as const,
  reconciliation: () => [...insuranceTPAKeys.all, "reconciliation"] as const,
};

export const insuranceTPAPreauthQueryOptions = () =>
  queryOptions({
    queryKey: insuranceTPAKeys.preauth(),
    queryFn: () => listInsuranceTPAPreauthServerFn(),
    staleTime: 30_000,
  });

export const insuranceTPAClaimsQueryOptions = () =>
  queryOptions({
    queryKey: insuranceTPAKeys.claims(),
    queryFn: () => listInsuranceTPAClaimsServerFn(),
    staleTime: 30_000,
  });

export const insuranceTPASettlementsQueryOptions = () =>
  queryOptions({
    queryKey: insuranceTPAKeys.settlements(),
    queryFn: () => listInsuranceTPASettlementsServerFn(),
    staleTime: 30_000,
  });

export const insuranceTPAReconciliationQueryOptions = () =>
  queryOptions({
    queryKey: insuranceTPAKeys.reconciliation(),
    queryFn: () => listInsuranceTPAReconciliationServerFn(),
    staleTime: 30_000,
  });

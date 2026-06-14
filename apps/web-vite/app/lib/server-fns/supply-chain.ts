/**
 * Tenant-safe supply-chain server functions for provider inventory workflows.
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

export interface SupplyInventoryItem {
  id: string;
  item_code: string;
  item_name: string;
  category: string;
  sub_category?: string;
  unit_of_measure: string;
  current_stock: number;
  reorder_level: number;
  reorder_quantity: number;
  storage_location?: string;
  status: string;
}

export interface PurchaseRequisition {
  id: string;
  pr_number: string;
  department?: string;
  priority: string;
  status: string;
  total_amount: number;
  required_date?: string;
  remarks?: string;
}

export interface ReorderRule {
  id: string;
  inventory_item_id: string;
  min_stock_level: number;
  max_stock_level: number;
  reorder_point: number;
  reorder_quantity: number;
  lead_time_days: number;
  auto_reorder: boolean;
}

export interface VendorContract {
  id: string;
  vendor_name: string;
  vendor_code: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  payment_terms?: string;
  delivery_terms?: string;
  status: string;
}

const supplyChainReadMiddleware = [
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware({
    action: "supply_chain.read",
    getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
  }),
];

export const listSupplyInventoryServerFn = createServerFn({ method: "GET" })
  .middleware(supplyChainReadMiddleware)
  .handler(async (): Promise<ListResponse<SupplyInventoryItem>> => {
    return encoreFetch<ListResponse<SupplyInventoryItem>>("/inpatient/supply-chain/inventory");
  });

export const listPurchaseRequisitionsServerFn = createServerFn({ method: "GET" })
  .middleware(supplyChainReadMiddleware)
  .handler(async (): Promise<ListResponse<PurchaseRequisition>> => {
    return encoreFetch<ListResponse<PurchaseRequisition>>(
      "/inpatient/supply-chain/purchase-requisitions",
    );
  });

export const listReorderRulesServerFn = createServerFn({ method: "GET" })
  .middleware(supplyChainReadMiddleware)
  .handler(async (): Promise<ListResponse<ReorderRule>> => {
    return encoreFetch<ListResponse<ReorderRule>>("/inpatient/supply-chain/reorder-rules");
  });

export const listVendorContractsServerFn = createServerFn({ method: "GET" })
  .middleware(supplyChainReadMiddleware)
  .handler(async (): Promise<ListResponse<VendorContract>> => {
    return encoreFetch<ListResponse<VendorContract>>("/inpatient/supply-chain/vendors");
  });

export const supplyChainKeys = {
  all: ["supply-chain"] as const,
  inventory: () => [...supplyChainKeys.all, "inventory"] as const,
  purchaseRequisitions: () => [...supplyChainKeys.all, "purchase-requisitions"] as const,
  reorderRules: () => [...supplyChainKeys.all, "reorder-rules"] as const,
  vendors: () => [...supplyChainKeys.all, "vendors"] as const,
};

export const supplyInventoryQueryOptions = () =>
  queryOptions({
    queryKey: supplyChainKeys.inventory(),
    queryFn: () => listSupplyInventoryServerFn(),
    staleTime: 60_000,
  });

export const purchaseRequisitionsQueryOptions = () =>
  queryOptions({
    queryKey: supplyChainKeys.purchaseRequisitions(),
    queryFn: () => listPurchaseRequisitionsServerFn(),
    staleTime: 30_000,
  });

export const reorderRulesQueryOptions = () =>
  queryOptions({
    queryKey: supplyChainKeys.reorderRules(),
    queryFn: () => listReorderRulesServerFn(),
    staleTime: 60_000,
  });

export const vendorContractsQueryOptions = () =>
  queryOptions({
    queryKey: supplyChainKeys.vendors(),
    queryFn: () => listVendorContractsServerFn(),
    staleTime: 60_000,
  });

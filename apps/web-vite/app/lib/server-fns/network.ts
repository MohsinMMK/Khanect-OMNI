/**
 * Network analytics TanStack Query options using server functions.
 */

import { queryOptions } from "@tanstack/react-query";
import {
  getNetworkOccupancy,
  getNetworkRevenue,
  getNetworkSatisfaction,
} from "../server/network-data";

const networkAll = ["network"] as const;
export const networkKeys = {
  all: networkAll,
  occupancy: [...networkAll, "occupancy"] as const,
  revenue: [...networkAll, "revenue"] as const,
  satisfaction: [...networkAll, "satisfaction"] as const,
};

export function networkOccupancyQueryOptions() {
  return queryOptions({
    queryKey: networkKeys.occupancy,
    queryFn: () => getNetworkOccupancy(),
  });
}

export function networkRevenueQueryOptions() {
  return queryOptions({
    queryKey: networkKeys.revenue,
    queryFn: () => getNetworkRevenue(),
  });
}

export function networkSatisfactionQueryOptions() {
  return queryOptions({
    queryKey: networkKeys.satisfaction,
    queryFn: () => getNetworkSatisfaction(),
  });
}

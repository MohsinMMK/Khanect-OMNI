/**
 * Network analytics TanStack Query options using server functions.
 */

import { queryOptions } from "@tanstack/react-query";
import {
  getNetworkOccupancy,
  getNetworkRevenue,
  getNetworkSatisfaction,
} from "../server/network-data";

export const networkKeys = {
  all: ["network"] as const,
  occupancy: [...networkKeys.all, "occupancy"] as const,
  revenue: [...networkKeys.all, "revenue"] as const,
  satisfaction: [...networkKeys.all, "satisfaction"] as const,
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

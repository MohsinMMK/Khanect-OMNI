/**
 * Network analytics server functions and TanStack Query options.
 */

import { createServerFn } from "@tanstack/react-start";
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

export const getNetworkOccupancyServerFn = createServerFn({ method: "GET" }).handler(
  async () => getNetworkOccupancy(),
);

export const getNetworkRevenueServerFn = createServerFn({ method: "GET" }).handler(
  async () => getNetworkRevenue(),
);

export const getNetworkSatisfactionServerFn = createServerFn({ method: "GET" }).handler(
  async () => getNetworkSatisfaction(),
);

export function networkOccupancyQueryOptions() {
  return queryOptions({
    queryKey: networkKeys.occupancy,
    queryFn: () => getNetworkOccupancyServerFn(),
  });
}

export function networkRevenueQueryOptions() {
  return queryOptions({
    queryKey: networkKeys.revenue,
    queryFn: () => getNetworkRevenueServerFn(),
  });
}

export function networkSatisfactionQueryOptions() {
  return queryOptions({
    queryKey: networkKeys.satisfaction,
    queryFn: () => getNetworkSatisfactionServerFn(),
  });
}

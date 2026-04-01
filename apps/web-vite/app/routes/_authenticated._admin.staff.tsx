import { createFileRoute } from "@tanstack/react-router";
import { staffListQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";

// Singleton runtime for route loaders
const webRuntime = createWebRuntime();
const defaultStaffTableInput = {
  sortBy: "name" as const,
  sortDirection: "asc" as const,
  limit: 25,
  offset: 0,
};

export const Route = createFileRoute("/_authenticated/_admin/staff")({
  loader: async ({ context }) => {
    // Per D-08: prefetch via queryClient.ensureQueryData
    await context.queryClient.ensureQueryData(
      staffListQueryOptions(webRuntime, defaultStaffTableInput),
    );
  },
});

import { createFileRoute } from "@tanstack/react-router";
import { patientsListQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";

// Singleton runtime for route loaders
const webRuntime = createWebRuntime();
const defaultPatientTableInput = {
  sortBy: "name" as const,
  sortDirection: "asc" as const,
  limit: 100,
  offset: 0,
};

export const Route = createFileRoute("/_authenticated/_provider/provider_/patients")({
  loader: async ({ context }) => {
    // Per D-08: prefetch via queryClient.ensureQueryData
    await context.queryClient.ensureQueryData(
      patientsListQueryOptions(webRuntime, defaultPatientTableInput),
    );
  },
  // Lazy component lives in companion file
});

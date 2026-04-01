import { createFileRoute } from "@tanstack/react-router";
import { platformHospitalsQueryOptions } from "../lib/server-fns/platform";

const DEFAULT_HOSPITAL_INPUT = {
  limit: 25,
  offset: 0,
  sortBy: "name" as const,
  sortDirection: "asc" as const,
};

export const Route = createFileRoute("/_platform/platform/hospitals")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(
      platformHospitalsQueryOptions(DEFAULT_HOSPITAL_INPUT),
    );
  },
  component: () => null,
});

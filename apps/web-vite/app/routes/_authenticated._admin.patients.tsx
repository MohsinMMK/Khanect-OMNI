import { createFileRoute } from "@tanstack/react-router";
import { prefetchAdminPatients } from "../lib/admin-route-prefetch";

// Validate status param
const VALID_STATUSES = ["all", "active", "admitted", "discharged", "critical"] as const;
type ValidStatus = (typeof VALID_STATUSES)[number];

// Validate view param
const VALID_VIEWS = ["table", "grid"] as const;
type ValidView = (typeof VALID_VIEWS)[number];

interface PatientsSearchParams {
  status?: ValidStatus;
  view?: ValidView;
  filters?: string;
}

export const Route = createFileRoute("/_authenticated/_admin/patients")({
  ssr: "data-only",
  validateSearch: (search: Record<string, unknown>): PatientsSearchParams => {
    const result: PatientsSearchParams = {};

    const status = search.status;
    if (typeof status === "string" && VALID_STATUSES.includes(status as ValidStatus)) {
      result.status = status as ValidStatus;
    }

    const view = search.view;
    if (typeof view === "string" && VALID_VIEWS.includes(view as ValidView)) {
      result.view = view as ValidView;
    }

    const filters = search.filters;
    if (typeof filters === "string") {
      result.filters = filters;
    }

    return result;
  },
  loader: async ({ context }) => {
    await prefetchAdminPatients(context.queryClient);
  },
});

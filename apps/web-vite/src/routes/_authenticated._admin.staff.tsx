import { createFileRoute } from "@tanstack/react-router";
import { adminStaffListQuery } from "../lib/admin-table-queries";

// Validate persona param
const VALID_PERSONAS = ["all", "admin", "provider", "fulfillment", "facilities"] as const;
type ValidPersona = (typeof VALID_PERSONAS)[number];

// Validate view param
const VALID_VIEWS = ["table", "grid"] as const;
type ValidView = (typeof VALID_VIEWS)[number];

interface StaffSearchParams {
  persona?: ValidPersona;
  view?: ValidView;
}

export const Route = createFileRoute("/_authenticated/_admin/staff")({
  validateSearch: (search: Record<string, unknown>): StaffSearchParams => {
    const result: StaffSearchParams = {};
    
    // Validate persona
    const persona = search.persona;
    if (typeof persona === "string" && VALID_PERSONAS.includes(persona as ValidPersona)) {
      result.persona = persona as ValidPersona;
    }
    
    // Validate view
    const view = search.view;
    if (typeof view === "string" && VALID_VIEWS.includes(view as ValidView)) {
      result.view = view as ValidView;
    }
    
    return result;
  },
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(adminStaffListQuery());
  },
});

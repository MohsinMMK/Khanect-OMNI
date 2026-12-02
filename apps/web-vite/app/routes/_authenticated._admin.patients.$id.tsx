import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import * as v from "valibot";
import { RouteErrorCard } from "../components/shell/error-components";

// Valibot schema for UUID validation
const UuidSchema = v.pipe(v.string(), v.uuid());

export const Route = createFileRoute("/_authenticated/_admin/patients/$id")({
  parseParams: (params) => {
    // Validate $id param with Valibot UUID schema
    const result = v.safeParse(UuidSchema, (params as { id: string }).id);
    if (!result.success) {
      throw new Error("Invalid patient ID");
    }
    return { id: result.output };
  },
  // Note: Data fetching moved to lazy route (client-only) to avoid SSR auth issues
  loader: async () => {
    return null;
  },
  errorComponent: PatientDetailError,
});

function PatientDetailError({ error }: ErrorComponentProps) {
  return <RouteErrorCard title="Patient Not Found" error={error} />;
}

import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import * as v from "valibot";
import { patientMedicationsListQueryOptions, patientRecordQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { RouteErrorCard } from "../components/shell/error-components";
import { patientBillingSummaryQueryOptions } from "../lib/server-fns/billing";

// Singleton runtime for route loaders
const webRuntime = createWebRuntime();

// Valibot schema for UUID validation
const UuidSchema = v.pipe(v.string(), v.uuid());

export const Route = createFileRoute("/_authenticated/_provider/provider_/patients_/$id")({
  parseParams: (params) => {
    // Validate $id param with Valibot UUID schema
    const result = v.safeParse(UuidSchema, (params as { id: string }).id);
    if (!result.success) {
      throw new Error("Invalid patient ID");
    }
    return { id: result.output };
  },
  loader: async ({ context, params }) => {
    // Per D-08: prefetch via queryClient.ensureQueryData
    await context.queryClient.ensureQueryData(patientRecordQueryOptions(webRuntime, params.id));
    await context.queryClient.ensureQueryData(
      patientMedicationsListQueryOptions(webRuntime, params.id),
    );
    await context.queryClient.ensureQueryData(patientBillingSummaryQueryOptions(params.id));
  },
  errorComponent: PatientDetailError,
});

function PatientDetailError({ error }: ErrorComponentProps) {
  return <RouteErrorCard title="Patient Not Found" error={error} />;
}

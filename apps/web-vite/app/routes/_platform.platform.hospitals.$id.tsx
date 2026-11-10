import { createFileRoute } from "@tanstack/react-router";
import * as v from "valibot";
import { Alert, AlertDescription, AlertTitle } from "@khanect/ui";
import { CircleAlertIcon } from "lucide-react";
import { platformHospitalDetailQueryOptions } from "../lib/server-fns/platform";

// UUID validation schema for $id param
const HospitalParamsSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
});

export const Route = createFileRoute("/_platform/platform/hospitals/$id")({
  params: {
    parse: (params) => v.parse(HospitalParamsSchema, params),
  },
  loader: async ({ context, params }) => {
    await context.queryClient.ensureQueryData(platformHospitalDetailQueryOptions(params.id));
  },
  errorComponent: ({ error }: { error: Error }) => (
    <Alert variant="error">
      <CircleAlertIcon />
      <AlertTitle>Failed to load hospital</AlertTitle>
      <AlertDescription>{error.message || "An unexpected error occurred"}</AlertDescription>
    </Alert>
  ),
  component: () => null,
});

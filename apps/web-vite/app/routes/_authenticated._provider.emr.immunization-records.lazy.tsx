// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/emr/immunization-records")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Immunization Records</h1>
      <p className="text-muted-foreground mt-2">Track patient vaccinations and immunizations.</p>
    </div>
  ),
});

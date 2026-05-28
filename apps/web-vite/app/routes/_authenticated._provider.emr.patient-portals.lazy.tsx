// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/emr/patient-portals")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Patient Portals</h1>
      <p className="text-muted-foreground mt-2">Manage patient portal access and preferences.</p>
    </div>
  ),
});

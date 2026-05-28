// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/ambulance/patient-handoff")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Patient Handoff</h1>
      <p className="text-muted-foreground mt-2">Patient handoff workflows.</p>
    </div>
  ),
});

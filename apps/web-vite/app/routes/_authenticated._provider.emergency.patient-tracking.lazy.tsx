// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/emergency/patient-tracking")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Patient Tracking</h1>
      <p className="text-muted-foreground mt-2">Track emergency patients through the system.</p>
    </div>
  ),
});

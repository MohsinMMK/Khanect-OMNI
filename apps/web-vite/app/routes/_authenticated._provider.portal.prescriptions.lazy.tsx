// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/portal/prescriptions")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Prescription Renewals</h1>
      <p className="text-muted-foreground mt-2">Online prescription renewal requests.</p>
    </div>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/marketing/patient-crm")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Patient CRM</h1>
      <p className="text-muted-foreground mt-2">Manage patient relationships and lifecycle.</p>
    </div>
  ),
});

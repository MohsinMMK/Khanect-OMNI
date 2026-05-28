// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/insurance-tpa/grievances")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Grievances</h1>
      <p className="text-muted-foreground mt-2">Patient and provider grievances.</p>
    </div>
  ),
});

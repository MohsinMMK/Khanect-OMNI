// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/emr/medication-history")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Medication History</h1>
      <p className="text-muted-foreground mt-2">View and manage patient medication history.</p>
    </div>
  ),
});

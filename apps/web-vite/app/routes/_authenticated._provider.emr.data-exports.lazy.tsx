// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/emr/data-exports")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Data Exports</h1>
      <p className="text-muted-foreground mt-2">Manage patient data exports and reports.</p>
    </div>
  ),
});

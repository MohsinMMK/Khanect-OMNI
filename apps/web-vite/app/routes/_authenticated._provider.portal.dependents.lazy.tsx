// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/portal/dependents")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Dependents</h1>
      <p className="text-muted-foreground mt-2">Patient dependent management.</p>
    </div>
  ),
});

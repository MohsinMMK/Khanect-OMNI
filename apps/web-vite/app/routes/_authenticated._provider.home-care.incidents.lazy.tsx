// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/home-care/incidents")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Home Incidents</h1>
      <p className="text-muted-foreground mt-2">Report and manage incidents during home care.</p>
    </div>
  ),
});

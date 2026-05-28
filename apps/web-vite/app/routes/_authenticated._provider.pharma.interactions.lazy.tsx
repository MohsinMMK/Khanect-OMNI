// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharma/interactions")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Drug Interactions</h1>
      <p className="text-muted-foreground mt-2">Interaction database and alerts.</p>
    </div>
  ),
});

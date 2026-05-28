// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/emr/encounter-summaries")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Encounter Summaries</h1>
      <p className="text-muted-foreground mt-2">View and manage patient encounter summaries.</p>
    </div>
  ),
});

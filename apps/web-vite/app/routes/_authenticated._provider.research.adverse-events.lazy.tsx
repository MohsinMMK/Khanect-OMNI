// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/research/adverse-events")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Adverse Events</h1>
      <p className="text-muted-foreground mt-2">Report and track adverse events in studies.</p>
    </div>
  ),
});

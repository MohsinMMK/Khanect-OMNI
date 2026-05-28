// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/group/resources")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Shared Resources</h1>
      <p className="text-muted-foreground mt-2">Staff sharing, equipment, blood bank.</p>
    </div>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/platform/developer-portals")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Developer Portals</h1>
      <p className="text-muted-foreground mt-2">Developer portal management.</p>
    </div>
  ),
});

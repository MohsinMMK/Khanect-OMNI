// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/mortuary/post-mortem")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Post-mortem Scheduling</h1>
      <p className="text-muted-foreground mt-2">Autopsy scheduling and reports.</p>
    </div>
  ),
});

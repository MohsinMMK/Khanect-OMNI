// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/response-management")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Response Management</h1>
      <p className="text-muted-foreground mt-2">Manage responses to patient feedback.</p>
    </div>
  ),
});

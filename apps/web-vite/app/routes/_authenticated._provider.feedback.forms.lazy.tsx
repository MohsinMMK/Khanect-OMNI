// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/forms")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Feedback Forms</h1>
      <p className="text-muted-foreground mt-2">Manage feedback forms and templates.</p>
    </div>
  ),
});

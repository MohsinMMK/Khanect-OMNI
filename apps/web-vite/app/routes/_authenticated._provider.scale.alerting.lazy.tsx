// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/scale/alerting")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Alerting Rules</h1>
      <p className="text-muted-foreground mt-2">Manage alerting rules and notifications.</p>
    </div>
  ),
});

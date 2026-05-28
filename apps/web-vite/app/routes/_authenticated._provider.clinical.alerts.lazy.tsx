// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/clinical/alerts")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Clinical Alerts v2</h1>
      <p className="text-muted-foreground mt-2">Escalation chains and snooze rules.</p>
    </div>
  ),
});

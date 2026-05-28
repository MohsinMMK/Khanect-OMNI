// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/escalation-workflows")(
  {
    component: () => (
      <div className="p-6">
        <h1 className="text-2xl font-semibold">Escalation Workflows</h1>
        <p className="text-muted-foreground mt-2">Configure feedback escalation workflows.</p>
      </div>
    ),
  },
);

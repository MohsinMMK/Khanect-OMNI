// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/platform/partner-integrations")(
  {
    component: () => (
      <div className="p-6">
        <h1 className="text-2xl font-semibold">Partner Integrations</h1>
        <p className="text-muted-foreground mt-2">Partner integration hub.</p>
      </div>
    ),
  },
);

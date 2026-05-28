// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/compliance/corrective-actions")(
  {
    component: () => (
      <div className="p-6">
        <h1 className="text-2xl font-semibold">Corrective Actions</h1>
        <p className="text-muted-foreground mt-2">Manage corrective actions.</p>
      </div>
    ),
  },
);

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/diagnostics/imaging-analytics")(
  {
    component: () => (
      <div className="p-6">
        <h1 className="text-2xl font-semibold">Imaging analytics</h1>
        <p className="text-muted-foreground mt-2">Diagnostics domain.</p>
      </div>
    ),
  },
);

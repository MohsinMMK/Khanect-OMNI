// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/corporate-health/occupational")(
  {
    component: () => (
      <div className="p-6">
        <h1 className="text-2xl font-semibold">Occupational Health</h1>
        <p className="text-muted-foreground mt-2">Workplace health and safety monitoring.</p>
      </div>
    ),
  },
);

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/satisfaction-reports")(
  {
    component: () => (
      <div className="p-6">
        <h1 className="text-2xl font-semibold">Satisfaction Reports</h1>
        <p className="text-muted-foreground mt-2">Generate and view satisfaction reports.</p>
      </div>
    ),
  },
);

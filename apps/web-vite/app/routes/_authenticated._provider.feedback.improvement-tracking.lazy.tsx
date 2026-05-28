// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/improvement-tracking")(
  {
    component: () => (
      <div className="p-6">
        <h1 className="text-2xl font-semibold">Improvement Tracking</h1>
        <p className="text-muted-foreground mt-2">Track improvement initiatives from feedback.</p>
      </div>
    ),
  },
);

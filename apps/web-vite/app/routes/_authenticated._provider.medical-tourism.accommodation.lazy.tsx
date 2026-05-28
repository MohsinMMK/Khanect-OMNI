// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/medical-tourism/accommodation")(
  {
    component: () => (
      <div className="p-6">
        <h1 className="text-2xl font-semibold">Accommodation</h1>
        <p className="text-muted-foreground mt-2">Medical tourism accommodation.</p>
      </div>
    ),
  },
);

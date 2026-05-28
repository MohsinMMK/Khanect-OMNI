// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/mental-health/group-therapy")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Group therapy</h1>
      <p className="text-muted-foreground mt-2">Mental health domain.</p>
    </div>
  ),
});

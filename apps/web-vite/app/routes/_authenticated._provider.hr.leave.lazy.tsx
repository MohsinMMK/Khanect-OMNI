// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/hr/leave")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Leave Requests</h1>
      <p className="text-muted-foreground mt-2">Leave applications and approvals.</p>
    </div>
  ),
});

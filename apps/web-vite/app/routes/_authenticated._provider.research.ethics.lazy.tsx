// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/research/ethics")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Ethics Approval</h1>
      <p className="text-muted-foreground mt-2">Track ethics committee approvals and renewals.</p>
    </div>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/scale/disaster-recovery")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Disaster Recovery</h1>
      <p className="text-muted-foreground mt-2">Manage disaster recovery plans.</p>
    </div>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/group/invoices")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Group Billing</h1>
      <p className="text-muted-foreground mt-2">Unified billing, revenue allocation.</p>
    </div>
  ),
});

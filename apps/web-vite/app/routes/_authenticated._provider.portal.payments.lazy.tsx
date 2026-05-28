// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/portal/payments")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Portal Payments</h1>
      <p className="text-muted-foreground mt-2">Online payment transactions.</p>
    </div>
  ),
});

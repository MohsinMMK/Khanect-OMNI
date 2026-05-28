// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/billing/recurring")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Invoice Automation</h1>
      <p className="text-muted-foreground mt-2">Recurring, package billing, auto-send.</p>
    </div>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/billing/tax")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">GST/Tax Compliance</h1>
      <p className="text-muted-foreground mt-2">Tax calculation, invoice formatting.</p>
    </div>
  ),
});

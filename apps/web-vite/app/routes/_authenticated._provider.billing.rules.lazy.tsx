// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/billing/rules")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Billing Rules</h1>
      <p className="text-muted-foreground mt-2">Charge master, auto-coding, tariff.</p>
    </div>
  ),
});

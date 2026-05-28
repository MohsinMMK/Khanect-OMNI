// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/billing/cashless")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Cashless Claims</h1>
      <p className="text-muted-foreground mt-2">Real-time eligibility, claim submission.</p>
    </div>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/billing/reimbursement")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Reimbursement Claims</h1>
      <p className="text-muted-foreground mt-2">Patient pay + claim, document upload.</p>
    </div>
  ),
});

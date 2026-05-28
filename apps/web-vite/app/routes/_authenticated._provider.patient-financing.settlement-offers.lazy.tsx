// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/patient-financing/settlement-offers",
)({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Settlement Offers</h1>
      <p className="text-muted-foreground mt-2">Loan settlement and recovery.</p>
    </div>
  ),
});

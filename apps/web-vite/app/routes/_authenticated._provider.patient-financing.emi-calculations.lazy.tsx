// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/patient-financing/emi-calculations",
)({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">EMI Calculations</h1>
      <p className="text-muted-foreground mt-2">EMI calculator and amortization.</p>
    </div>
  ),
});

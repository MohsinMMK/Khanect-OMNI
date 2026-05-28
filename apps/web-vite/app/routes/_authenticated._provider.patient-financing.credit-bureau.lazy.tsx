// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/patient-financing/credit-bureau",
)({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Credit Bureau</h1>
      <p className="text-muted-foreground mt-2">Credit score and bureau reports.</p>
    </div>
  ),
});

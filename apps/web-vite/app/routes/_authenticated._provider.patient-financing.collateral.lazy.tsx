// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/patient-financing/collateral")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Collateral</h1>
      <p className="text-muted-foreground mt-2">Collateral and security tracking.</p>
    </div>
  ),
});

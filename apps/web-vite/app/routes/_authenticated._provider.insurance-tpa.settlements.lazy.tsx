// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/insurance-tpa/settlements")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Settlements</h1>
      <p className="text-muted-foreground mt-2">Claim settlements and reconciliation.</p>
    </div>
  ),
});

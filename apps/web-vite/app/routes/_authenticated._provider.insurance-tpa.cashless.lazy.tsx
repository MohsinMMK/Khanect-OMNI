// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/insurance-tpa/cashless")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Cashless</h1>
      <p className="text-muted-foreground mt-2">Cashless workflow and approvals.</p>
    </div>
  ),
});

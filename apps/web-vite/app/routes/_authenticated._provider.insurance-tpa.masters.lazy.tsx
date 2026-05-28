// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/insurance-tpa/masters")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">TPA Masters</h1>
      <p className="text-muted-foreground mt-2">TPA master data and agreements.</p>
    </div>
  ),
});

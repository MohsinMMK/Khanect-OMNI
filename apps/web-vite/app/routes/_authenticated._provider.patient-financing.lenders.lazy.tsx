// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/patient-financing/lenders")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Lenders</h1>
      <p className="text-muted-foreground mt-2">Financing lenders and partners.</p>
    </div>
  ),
});

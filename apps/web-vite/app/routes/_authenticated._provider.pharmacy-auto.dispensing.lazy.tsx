// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharmacy-auto/dispensing")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Automated Dispensing</h1>
      <p className="text-muted-foreground mt-2">Pharmacy automation dispensing logs.</p>
    </div>
  ),
});

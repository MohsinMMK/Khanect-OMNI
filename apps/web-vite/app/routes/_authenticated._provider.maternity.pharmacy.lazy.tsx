// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/maternity/pharmacy")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Pharmacy</h1>
      <p className="text-muted-foreground mt-2">Maternity domain.</p>
    </div>
  ),
});

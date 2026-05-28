// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharmacy-auto/operations")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">24/7 Operations</h1>
      <p className="text-muted-foreground mt-2">Pharmacy shift operations.</p>
    </div>
  ),
});

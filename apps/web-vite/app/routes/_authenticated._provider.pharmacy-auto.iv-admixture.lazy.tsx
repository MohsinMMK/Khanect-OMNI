// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharmacy-auto/iv-admixture")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">IV Admixture</h1>
      <p className="text-muted-foreground mt-2">IV preparation and admixture tracking.</p>
    </div>
  ),
});

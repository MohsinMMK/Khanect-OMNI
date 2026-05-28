// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharmacy-auto/quality")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Quality Control</h1>
      <p className="text-muted-foreground mt-2">QC testing and results.</p>
    </div>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/insurance-tpa/reports")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Reports</h1>
      <p className="text-muted-foreground mt-2">TPA analytics and reports.</p>
    </div>
  ),
});

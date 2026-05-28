// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/cafeteria/dietary-compliance")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Dietary Compliance</h1>
      <p className="text-muted-foreground mt-2">Dietary compliance monitoring.</p>
    </div>
  ),
});

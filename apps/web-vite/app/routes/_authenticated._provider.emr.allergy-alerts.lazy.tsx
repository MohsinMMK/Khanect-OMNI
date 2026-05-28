// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/emr/allergy-alerts")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Allergy Alerts</h1>
      <p className="text-muted-foreground mt-2">Track patient allergies and adverse reactions.</p>
    </div>
  ),
});

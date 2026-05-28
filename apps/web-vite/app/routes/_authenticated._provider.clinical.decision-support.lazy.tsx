// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/clinical/decision-support")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Clinical Decision Support</h1>
      <p className="text-muted-foreground mt-2">Drug alerts, protocols, and contraindications.</p>
    </div>
  ),
});

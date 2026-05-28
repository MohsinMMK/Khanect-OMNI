// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/emr/care-transitions")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Care Transitions</h1>
      <p className="text-muted-foreground mt-2">Track patient care transitions and handoffs.</p>
    </div>
  ),
});

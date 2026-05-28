// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/compliance/training")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Training Compliance</h1>
      <p className="text-muted-foreground mt-2">Manage compliance training.</p>
    </div>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/insurance-tpa/denials")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Denials</h1>
      <p className="text-muted-foreground mt-2">Denial management and appeals.</p>
    </div>
  ),
});

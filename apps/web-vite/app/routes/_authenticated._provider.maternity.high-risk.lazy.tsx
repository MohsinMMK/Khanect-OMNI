// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/maternity/high-risk")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">High risk</h1>
      <p className="text-muted-foreground mt-2">Maternity domain.</p>
    </div>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/quality/peer-review")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Peer Reviews</h1>
      <p className="text-muted-foreground mt-2">Manage peer review processes.</p>
    </div>
  ),
});

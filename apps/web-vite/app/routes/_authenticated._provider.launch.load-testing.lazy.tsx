// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/launch/load-testing")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Load Testing</h1>
      <p className="text-muted-foreground mt-2">Concurrency, throughput, error rate.</p>
    </div>
  ),
});

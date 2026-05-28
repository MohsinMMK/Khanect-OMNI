// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/launch/performance")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Performance Benchmarking</h1>
      <p className="text-muted-foreground mt-2">Core Web Vitals, TTI, API latency.</p>
    </div>
  ),
});

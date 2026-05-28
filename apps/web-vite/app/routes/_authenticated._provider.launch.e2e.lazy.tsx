// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/launch/e2e")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">E2E Testing Suite</h1>
      <p className="text-muted-foreground mt-2">Playwright test results, coverage, failures.</p>
    </div>
  ),
});

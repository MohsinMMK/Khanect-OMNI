// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/mental-health/psychological-testing",
)({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Psychological testing</h1>
      <p className="text-muted-foreground mt-2">Mental health domain.</p>
    </div>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/corporate-health/employee-records",
)({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Employee Health Records</h1>
      <p className="text-muted-foreground mt-2">Employee medical histories and profiles.</p>
    </div>
  ),
});

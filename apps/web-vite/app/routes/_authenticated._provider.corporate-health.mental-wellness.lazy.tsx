// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/corporate-health/mental-wellness",
)({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Mental Wellness</h1>
      <p className="text-muted-foreground mt-2">EAP and mental wellness programs.</p>
    </div>
  ),
});

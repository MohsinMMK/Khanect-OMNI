// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/mental-health/assessments")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Assessments</h1>
      <p className="text-muted-foreground mt-2">Mental health domain.</p>
    </div>
  ),
});

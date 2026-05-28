// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/quality/safety-goals")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Patient Safety Goals</h1>
      <p className="text-muted-foreground mt-2">Monitor patient safety objectives.</p>
    </div>
  ),
});

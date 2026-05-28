// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/quality/infection")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Infection Control</h1>
      <p className="text-muted-foreground mt-2">Monitor and control infections.</p>
    </div>
  ),
});

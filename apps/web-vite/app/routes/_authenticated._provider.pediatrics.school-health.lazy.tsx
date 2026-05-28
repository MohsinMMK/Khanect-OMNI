// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/pediatrics/school-health")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">School health</h1>
      <p className="text-muted-foreground mt-2">Pediatrics domain.</p>
    </div>
  ),
});

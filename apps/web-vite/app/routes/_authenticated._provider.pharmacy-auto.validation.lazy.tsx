// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharmacy-auto/validation")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Prescription Validation</h1>
      <p className="text-muted-foreground mt-2">Prescription validation logs.</p>
    </div>
  ),
});

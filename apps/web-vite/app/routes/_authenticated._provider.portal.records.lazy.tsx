// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/portal/records")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Portal Records</h1>
      <p className="text-muted-foreground mt-2">Patient medical records access.</p>
    </div>
  ),
});

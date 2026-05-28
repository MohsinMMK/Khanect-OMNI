// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/medical-tourism/caregivers")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Caregivers</h1>
      <p className="text-muted-foreground mt-2">Medical tourism caregivers.</p>
    </div>
  ),
});

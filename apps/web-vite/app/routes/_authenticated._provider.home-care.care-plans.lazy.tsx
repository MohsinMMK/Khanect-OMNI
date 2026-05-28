// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/home-care/care-plans")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Care Plans</h1>
      <p className="text-muted-foreground mt-2">Home care plans and schedules.</p>
    </div>
  ),
});

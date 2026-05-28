// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/home-care/vitals")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Home Vitals</h1>
      <p className="text-muted-foreground mt-2">Remote vital signs monitoring at home.</p>
    </div>
  ),
});

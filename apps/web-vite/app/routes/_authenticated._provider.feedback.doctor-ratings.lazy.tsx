// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/doctor-ratings")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Doctor Ratings</h1>
      <p className="text-muted-foreground mt-2">View doctor satisfaction ratings.</p>
    </div>
  ),
});

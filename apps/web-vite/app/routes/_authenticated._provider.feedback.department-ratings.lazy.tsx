// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/department-ratings")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Department Ratings</h1>
      <p className="text-muted-foreground mt-2">View department satisfaction ratings.</p>
    </div>
  ),
});

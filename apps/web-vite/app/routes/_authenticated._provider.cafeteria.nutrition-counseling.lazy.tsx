// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/cafeteria/nutrition-counseling",
)({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Nutrition Counseling</h1>
      <p className="text-muted-foreground mt-2">Nutrition counseling sessions.</p>
    </div>
  ),
});

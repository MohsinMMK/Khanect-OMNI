// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/cafeteria/meal-delivery")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Meal Delivery</h1>
      <p className="text-muted-foreground mt-2">Meal delivery tracking.</p>
    </div>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/cafeteria/meal-orders")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Meal Orders</h1>
      <p className="text-muted-foreground mt-2">Patient meal orders and tracking.</p>
    </div>
  ),
});

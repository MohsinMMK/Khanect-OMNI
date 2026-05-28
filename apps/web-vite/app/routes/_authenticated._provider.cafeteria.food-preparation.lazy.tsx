// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/cafeteria/food-preparation")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Food Preparation</h1>
      <p className="text-muted-foreground mt-2">Food prep and hygiene tracking.</p>
    </div>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/cafeteria/food-safety")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Food Safety</h1>
      <p className="text-muted-foreground mt-2">Food safety audits and checks.</p>
    </div>
  ),
});

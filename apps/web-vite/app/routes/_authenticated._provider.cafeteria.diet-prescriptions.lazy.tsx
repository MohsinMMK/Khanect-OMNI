// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/cafeteria/diet-prescriptions")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Diet Prescriptions</h1>
      <p className="text-muted-foreground mt-2">Dietary prescriptions and plans.</p>
    </div>
  ),
});

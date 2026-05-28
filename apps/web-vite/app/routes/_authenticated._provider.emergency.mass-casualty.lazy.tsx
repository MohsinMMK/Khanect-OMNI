// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/emergency/mass-casualty")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Mass Casualty</h1>
      <p className="text-muted-foreground mt-2">Coordinate mass casualty incidents.</p>
    </div>
  ),
});

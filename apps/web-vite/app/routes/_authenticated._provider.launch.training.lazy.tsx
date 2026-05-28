// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/launch/training")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Training Materials</h1>
      <p className="text-muted-foreground mt-2">Videos, manuals, certification.</p>
    </div>
  ),
});

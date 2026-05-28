// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/dental/orthodontic")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Orthodontic Tracking</h1>
      <p className="text-muted-foreground mt-2">Track orthodontic treatments.</p>
    </div>
  ),
});

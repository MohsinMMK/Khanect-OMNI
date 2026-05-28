// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/dental/oral-surgery")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Oral Surgery</h1>
      <p className="text-muted-foreground mt-2">Manage oral surgery procedures.</p>
    </div>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/dental/pediatric")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Pediatric Dentistry</h1>
      <p className="text-muted-foreground mt-2">Manage pediatric dental care.</p>
    </div>
  ),
});

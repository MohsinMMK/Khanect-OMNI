// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/ophthalmology/pediatric-eye")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Pediatric Eye</h1>
      <p className="text-muted-foreground mt-2">Pediatric ophthalmology examinations.</p>
    </div>
  ),
});

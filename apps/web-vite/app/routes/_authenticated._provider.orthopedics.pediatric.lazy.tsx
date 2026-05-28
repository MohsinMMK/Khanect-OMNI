// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/orthopedics/pediatric")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Pediatric Orthopedics</h1>
    </div>
  ),
});

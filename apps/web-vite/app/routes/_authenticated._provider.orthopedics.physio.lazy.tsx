// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/orthopedics/physio")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Physio Integration</h1>
    </div>
  ),
});

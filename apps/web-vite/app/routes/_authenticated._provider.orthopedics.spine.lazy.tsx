// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/orthopedics/spine")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Spine Surgery</h1>
    </div>
  ),
});

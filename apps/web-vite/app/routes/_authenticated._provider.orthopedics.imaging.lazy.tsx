// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/orthopedics/imaging")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Orthopedic Imaging</h1>
    </div>
  ),
});

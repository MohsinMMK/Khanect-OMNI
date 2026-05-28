// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/orthopedics/arthroscopy")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Arthroscopy</h1>
    </div>
  ),
});

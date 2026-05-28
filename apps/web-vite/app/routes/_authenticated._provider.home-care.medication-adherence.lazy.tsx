// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/home-care/medication-adherence",
)({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Medication Adherence</h1>
      <p className="text-muted-foreground mt-2">Track medication adherence for home patients.</p>
    </div>
  ),
});

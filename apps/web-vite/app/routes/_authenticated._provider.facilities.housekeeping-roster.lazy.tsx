// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/facilities/housekeeping-roster",
)({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Housekeeping Roster</h1>
      <p className="text-muted-foreground mt-2">Staff assignments and shifts.</p>
    </div>
  ),
});

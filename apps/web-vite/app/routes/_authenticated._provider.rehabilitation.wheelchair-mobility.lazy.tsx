// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/rehabilitation/wheelchair-mobility",
)({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Wheelchair mobility</h1>
      <p className="text-muted-foreground mt-2">Rehabilitation domain.</p>
    </div>
  ),
});

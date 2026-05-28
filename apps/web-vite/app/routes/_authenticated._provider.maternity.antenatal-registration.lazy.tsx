// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/maternity/antenatal-registration",
)({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Antenatal registration</h1>
      <p className="text-muted-foreground mt-2">Maternity domain.</p>
    </div>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/ophthalmology/cataract-surgery",
)({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Cataract Surgery</h1>
      <p className="text-muted-foreground mt-2">Cataract surgery scheduling and outcomes.</p>
    </div>
  ),
});

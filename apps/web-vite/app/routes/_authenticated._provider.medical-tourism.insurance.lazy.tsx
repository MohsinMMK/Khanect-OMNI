// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/medical-tourism/insurance")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Insurance</h1>
      <p className="text-muted-foreground mt-2">Medical tourism insurance.</p>
    </div>
  ),
});

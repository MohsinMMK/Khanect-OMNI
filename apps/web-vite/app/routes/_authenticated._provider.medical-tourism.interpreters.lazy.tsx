// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/medical-tourism/interpreters")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Interpreters</h1>
      <p className="text-muted-foreground mt-2">Medical tourism interpreters.</p>
    </div>
  ),
});

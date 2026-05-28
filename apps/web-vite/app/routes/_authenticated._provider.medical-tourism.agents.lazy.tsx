// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/medical-tourism/agents")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Agents</h1>
      <p className="text-muted-foreground mt-2">Medical tourism agents.</p>
    </div>
  ),
});

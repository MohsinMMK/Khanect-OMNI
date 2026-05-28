// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/research/randomization")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Randomization</h1>
      <p className="text-muted-foreground mt-2">
        Manage patient randomization and arm assignments.
      </p>
    </div>
  ),
});

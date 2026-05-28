// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/platform/changelog")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Changelog</h1>
      <p className="text-muted-foreground mt-2">Platform changelog and releases.</p>
    </div>
  ),
});

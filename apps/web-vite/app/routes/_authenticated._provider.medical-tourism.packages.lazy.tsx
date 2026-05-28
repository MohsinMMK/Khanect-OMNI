// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/medical-tourism/packages")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Packages</h1>
      <p className="text-muted-foreground mt-2">Medical tourism packages.</p>
    </div>
  ),
});

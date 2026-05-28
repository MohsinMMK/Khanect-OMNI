// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/waste-cssd/sterilization")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Sterilization Tracking</h1>
      <p className="text-muted-foreground mt-2">Autoclave cycles and parameter tracking.</p>
    </div>
  ),
});

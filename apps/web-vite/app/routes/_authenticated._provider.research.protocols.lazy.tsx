// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/research/protocols")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Protocols</h1>
      <p className="text-muted-foreground mt-2">Manage study protocols and amendments.</p>
    </div>
  ),
});

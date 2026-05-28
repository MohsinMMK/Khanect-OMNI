// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/emergency/protocols")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Protocols</h1>
      <p className="text-muted-foreground mt-2">Emergency protocols and procedures.</p>
    </div>
  ),
});

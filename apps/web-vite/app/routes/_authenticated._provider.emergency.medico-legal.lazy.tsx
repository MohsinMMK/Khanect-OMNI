// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/emergency/medico-legal")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Medico-Legal</h1>
      <p className="text-muted-foreground mt-2">Handle medico-legal cases and documentation.</p>
    </div>
  ),
});

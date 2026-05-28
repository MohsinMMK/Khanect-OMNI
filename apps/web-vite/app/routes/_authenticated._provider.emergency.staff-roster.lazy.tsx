// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/emergency/staff-roster")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Staff Roster</h1>
      <p className="text-muted-foreground mt-2">Manage emergency department staff roster.</p>
    </div>
  ),
});

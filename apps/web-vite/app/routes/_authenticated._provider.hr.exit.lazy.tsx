// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/hr/exit")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Exit & Offboarding</h1>
      <p className="text-muted-foreground mt-2">Employee exit and offboarding workflow.</p>
    </div>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharmacy-auto/antimicrobial")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Antimicrobial Stewardship</h1>
      <p className="text-muted-foreground mt-2">Antimicrobial stewardship tracking.</p>
    </div>
  ),
});

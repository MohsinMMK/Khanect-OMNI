// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/cardiology/surgery")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Surgery</h1>
      <p className="text-muted-foreground mt-2">Cardiology Surgery records.</p>
    </div>
  ),
});

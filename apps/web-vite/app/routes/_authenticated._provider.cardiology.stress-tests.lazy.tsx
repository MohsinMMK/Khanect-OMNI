// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/cardiology/stress-tests")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Stress Tests</h1>
      <p className="text-muted-foreground mt-2">Cardiology Stress Tests records.</p>
    </div>
  ),
});

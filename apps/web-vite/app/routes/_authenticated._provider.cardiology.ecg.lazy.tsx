// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/cardiology/ecg")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Ecg</h1>
      <p className="text-muted-foreground mt-2">Cardiology Ecg records.</p>
    </div>
  ),
});

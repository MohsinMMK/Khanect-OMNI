// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/home-care/recovery-tracking")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Recovery Tracking</h1>
      <p className="text-muted-foreground mt-2">Monitor patient recovery progress at home.</p>
    </div>
  ),
});

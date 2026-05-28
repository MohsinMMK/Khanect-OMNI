// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/research/grants")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Grants</h1>
      <p className="text-muted-foreground mt-2">Track research grants and funding.</p>
    </div>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/dental/periodontics")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Periodontics</h1>
      <p className="text-muted-foreground mt-2">Manage gum and periodontal care.</p>
    </div>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/dental/endodontics")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Endodontics</h1>
      <p className="text-muted-foreground mt-2">Manage root canal treatments.</p>
    </div>
  ),
});

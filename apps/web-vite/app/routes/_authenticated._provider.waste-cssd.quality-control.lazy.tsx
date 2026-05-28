// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/waste-cssd/quality-control")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">CSSD Quality Control</h1>
      <p className="text-muted-foreground mt-2">Quality testing and validation records.</p>
    </div>
  ),
});

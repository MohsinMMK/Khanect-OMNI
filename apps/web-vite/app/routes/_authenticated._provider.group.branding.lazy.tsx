// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/group/branding")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">White-label Branding</h1>
      <p className="text-muted-foreground mt-2">Logo, colors, domain, mobile app.</p>
    </div>
  ),
});

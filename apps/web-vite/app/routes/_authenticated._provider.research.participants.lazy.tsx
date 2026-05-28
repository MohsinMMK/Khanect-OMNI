// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/research/participants")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Research Participants</h1>
      <p className="text-muted-foreground mt-2">Track study participants and enrollment.</p>
    </div>
  ),
});

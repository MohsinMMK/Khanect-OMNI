// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/nps-scores")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">NPS Scores</h1>
      <p className="text-muted-foreground mt-2">Track Net Promoter Score metrics.</p>
    </div>
  ),
});

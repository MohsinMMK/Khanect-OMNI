// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/sentiment-analysis")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Sentiment Analysis</h1>
      <p className="text-muted-foreground mt-2">Analyze patient feedback sentiment.</p>
    </div>
  ),
});

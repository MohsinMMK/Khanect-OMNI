// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/survey-responses")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Survey Responses</h1>
      <p className="text-muted-foreground mt-2">View and analyze survey responses.</p>
    </div>
  ),
});

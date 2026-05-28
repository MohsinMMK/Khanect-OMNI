// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/home-care/feedback")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Home Feedback</h1>
      <p className="text-muted-foreground mt-2">Patient and caregiver feedback on home care.</p>
    </div>
  ),
});

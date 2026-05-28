// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/home-care/nurse-visits")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Nurse Visits</h1>
      <p className="text-muted-foreground mt-2">Schedule and track home nurse visits.</p>
    </div>
  ),
});

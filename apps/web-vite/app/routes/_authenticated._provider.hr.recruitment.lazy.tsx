// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/hr/recruitment")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Recruitment</h1>
      <p className="text-muted-foreground mt-2">Job postings and candidate tracking.</p>
    </div>
  ),
});

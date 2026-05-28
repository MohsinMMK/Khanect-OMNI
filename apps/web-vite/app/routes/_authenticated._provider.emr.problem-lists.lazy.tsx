// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/emr/problem-lists")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Problem Lists</h1>
      <p className="text-muted-foreground mt-2">Manage patient problem lists and diagnoses.</p>
    </div>
  ),
});

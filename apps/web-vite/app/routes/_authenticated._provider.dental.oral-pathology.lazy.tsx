// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/dental/oral-pathology")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Oral Pathology</h1>
      <p className="text-muted-foreground mt-2">Manage oral pathology cases.</p>
    </div>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/emr/document-versions")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Document Versions</h1>
      <p className="text-muted-foreground mt-2">Manage document versioning and history.</p>
    </div>
  ),
});

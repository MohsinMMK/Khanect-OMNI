// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/labs/pacs")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">PACS</h1>
      <p className="text-muted-foreground mt-2">Imaging studies and DICOM viewer.</p>
    </div>
  ),
});

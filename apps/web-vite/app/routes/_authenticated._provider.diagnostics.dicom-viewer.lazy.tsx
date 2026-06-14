// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/diagnostics/dicom-viewer")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Dicom viewer"} description={"Diagnostics domain."} />
      </PageSurface>
  ),
});

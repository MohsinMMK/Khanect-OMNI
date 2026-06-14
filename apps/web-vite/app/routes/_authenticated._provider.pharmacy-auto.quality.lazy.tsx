// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharmacy-auto/quality")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Quality Control"} description={"QC testing and results."} />
      </PageSurface>
  ),
});

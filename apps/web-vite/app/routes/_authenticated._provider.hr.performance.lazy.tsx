// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/hr/performance")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Performance Reviews"} description={"Employee performance and appraisals."} />
      </PageSurface>
  ),
});

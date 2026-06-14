// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/analytics/readmission")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Readmission Rates"} description={"Patient readmission analysis."} />
      </PageSurface>
  ),
});

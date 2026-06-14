// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharmacy-auto/iv-admixture")({
  component: () => (
    <PageSurface>
        <PageHeader title={"IV Admixture"} description={"IV preparation and admixture tracking."} />
      </PageSurface>
  ),
});

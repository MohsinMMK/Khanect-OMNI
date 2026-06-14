// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharmacy-auto/narcotics")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Narcotics Control"} description={"Controlled substance tracking."} />
      </PageSurface>
  ),
});

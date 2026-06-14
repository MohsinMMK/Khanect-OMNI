// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/research/data-collection")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Data Collection"} description={"Manage study data collection and verification."} />
      </PageSurface>
  ),
});

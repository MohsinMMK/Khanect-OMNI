// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/waste-cssd/bio-waste")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Bio-waste Tracking"} description={"Waste collection and disposal tracking."} />
      </PageSurface>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/waste-cssd/quality-control")({
  component: () => (
    <PageSurface>
        <PageHeader title={"CSSD Quality Control"} description={"Quality testing and validation records."} />
      </PageSurface>
  ),
});

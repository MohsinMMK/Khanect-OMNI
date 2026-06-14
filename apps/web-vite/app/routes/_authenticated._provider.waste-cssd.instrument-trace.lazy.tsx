// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/waste-cssd/instrument-trace")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Instrument Traceability"} description={"Instrument tracking and usage history."} />
      </PageSurface>
  ),
});

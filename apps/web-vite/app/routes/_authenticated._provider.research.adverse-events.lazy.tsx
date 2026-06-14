// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/research/adverse-events")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Adverse Events"} description={"Report and track adverse events in studies."} />
      </PageSurface>
  ),
});

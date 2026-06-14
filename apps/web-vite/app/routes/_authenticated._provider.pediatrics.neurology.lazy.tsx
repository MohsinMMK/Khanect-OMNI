// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/pediatrics/neurology")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Neurology"} description={"Pediatrics domain."} />
      </PageSurface>
  ),
});

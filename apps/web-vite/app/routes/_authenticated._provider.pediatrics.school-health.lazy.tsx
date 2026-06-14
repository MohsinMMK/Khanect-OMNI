// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/pediatrics/school-health")({
  component: () => (
    <PageSurface>
        <PageHeader title={"School health"} description={"Pediatrics domain."} />
      </PageSurface>
  ),
});

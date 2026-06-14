// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/pediatrics/vaccinations")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Vaccinations"} description={"Pediatrics domain."} />
      </PageSurface>
  ),
});

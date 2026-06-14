// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/pediatrics/growth-charts")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Growth charts"} description={"Pediatrics domain."} />
      </PageSurface>
  ),
});

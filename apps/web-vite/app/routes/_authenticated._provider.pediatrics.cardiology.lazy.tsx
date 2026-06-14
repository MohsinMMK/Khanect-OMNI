// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/pediatrics/cardiology")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Cardiology"} description={"Pediatrics domain."} />
      </PageSurface>
  ),
});

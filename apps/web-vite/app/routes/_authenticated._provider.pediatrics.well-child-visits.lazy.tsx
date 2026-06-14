// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/pediatrics/well-child-visits")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Well child visits"} description={"Pediatrics domain."} />
      </PageSurface>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/pediatrics/gastroenterology")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Gastroenterology"} description={"Pediatrics domain."} />
      </PageSurface>
  ),
});

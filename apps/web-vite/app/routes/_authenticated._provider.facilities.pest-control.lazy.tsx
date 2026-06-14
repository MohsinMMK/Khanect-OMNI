// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/facilities/pest-control")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Pest Control"} description={"Description."} />
      </PageSurface>
  ),
});

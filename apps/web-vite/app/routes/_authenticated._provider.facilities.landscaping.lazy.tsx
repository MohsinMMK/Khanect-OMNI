// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/facilities/landscaping")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Landscaping"} description={"Description."} />
      </PageSurface>
  ),
});

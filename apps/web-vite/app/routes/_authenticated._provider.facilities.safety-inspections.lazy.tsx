// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/facilities/safety-inspections")(
  {
    component: () => (
      <PageSurface>
        <PageHeader title={"Safety Inspections"} description={"Description."} />
      </PageSurface>
    ),
  },
);

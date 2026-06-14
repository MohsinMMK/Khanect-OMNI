// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/facilities/visitor-management")(
  {
    component: () => (
      <PageSurface>
        <PageHeader title={"Visitor Management"} description={"Description."} />
      </PageSurface>
    ),
  },
);

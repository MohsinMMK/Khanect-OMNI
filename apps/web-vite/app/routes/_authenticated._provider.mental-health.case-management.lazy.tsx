// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/mental-health/case-management")(
  {
    component: () => (
      <PageSurface>
        <PageHeader title={"Case management"} description={"Mental health domain."} />
      </PageSurface>
    ),
  },
);

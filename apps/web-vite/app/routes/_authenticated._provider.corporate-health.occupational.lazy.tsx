// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/corporate-health/occupational")(
  {
    component: () => (
      <PageSurface>
        <PageHeader title={"Occupational Health"} description={"Workplace health and safety monitoring."} />
      </PageSurface>
    ),
  },
);

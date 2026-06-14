// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/compliance/corrective-actions")(
  {
    component: () => (
      <PageSurface>
        <PageHeader title={"Corrective Actions"} description={"Manage corrective actions."} />
      </PageSurface>
    ),
  },
);

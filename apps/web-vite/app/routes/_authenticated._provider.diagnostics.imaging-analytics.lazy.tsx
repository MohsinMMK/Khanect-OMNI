// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/diagnostics/imaging-analytics")(
  {
    component: () => (
      <PageSurface>
        <PageHeader title={"Imaging analytics"} description={"Diagnostics domain."} />
      </PageSurface>
    ),
  },
);

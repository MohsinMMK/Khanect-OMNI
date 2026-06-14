// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/platform/partner-integrations")(
  {
    component: () => (
      <PageSurface>
        <PageHeader title={"Partner Integrations"} description={"Partner integration hub."} />
      </PageSurface>
    ),
  },
);

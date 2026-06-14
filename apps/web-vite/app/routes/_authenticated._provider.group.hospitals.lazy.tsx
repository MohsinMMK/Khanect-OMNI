// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/group/hospitals")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Hospital Groups"} description={"Multi-hospital admin, user management."} />
      </PageSurface>
  ),
});

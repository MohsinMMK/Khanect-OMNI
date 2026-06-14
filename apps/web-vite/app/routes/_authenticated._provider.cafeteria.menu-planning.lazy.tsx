// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/cafeteria/menu-planning")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Menu Planning"} description={"Menu planning and scheduling."} />
      </PageSurface>
  ),
});

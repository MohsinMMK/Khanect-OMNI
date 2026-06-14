// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/cafeteria/dietary-compliance")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Dietary Compliance"} description={"Dietary compliance monitoring."} />
      </PageSurface>
  ),
});

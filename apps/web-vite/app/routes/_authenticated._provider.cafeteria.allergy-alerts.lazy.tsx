// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/cafeteria/allergy-alerts")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Allergy Alerts"} description={"Food allergy alerts and monitoring."} />
      </PageSurface>
  ),
});

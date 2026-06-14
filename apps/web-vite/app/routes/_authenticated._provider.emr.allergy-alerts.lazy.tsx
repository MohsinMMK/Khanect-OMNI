// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/emr/allergy-alerts")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Allergy Alerts"} description={"Track patient allergies and adverse reactions."} />
      </PageSurface>
  ),
});

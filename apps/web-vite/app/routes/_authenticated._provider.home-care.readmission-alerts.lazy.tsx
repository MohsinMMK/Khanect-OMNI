// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/home-care/readmission-alerts")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Readmission Alerts"} description={"Alerts for potential readmission risks."} />
      </PageSurface>
  ),
});

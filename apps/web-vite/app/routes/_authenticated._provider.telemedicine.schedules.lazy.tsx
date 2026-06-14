// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/telemedicine/schedules")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Telemedicine Schedules"} description={"Schedule and manage telemedicine appointments."} />
      </PageSurface>
  ),
});

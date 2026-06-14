// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/emergency/ambulance-handoff")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Ambulance Handoff"} description={"Manage ambulance to ER patient handoff."} />
      </PageSurface>
  ),
});

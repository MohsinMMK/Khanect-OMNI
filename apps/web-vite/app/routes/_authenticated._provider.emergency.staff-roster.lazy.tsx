// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/emergency/staff-roster")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Staff Roster"} description={"Manage emergency department staff roster."} />
      </PageSurface>
  ),
});

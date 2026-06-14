// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/cardiology/pacemaker")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Pacemaker"} description={"Cardiology Pacemaker records."} />
      </PageSurface>
  ),
});

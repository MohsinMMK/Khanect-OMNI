// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/scale/disaster-recovery")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Disaster Recovery"} description={"Manage disaster recovery plans."} />
      </PageSurface>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/scale/auto-scaling")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Auto Scaling"} description={"Manage auto scaling policies."} />
      </PageSurface>
  ),
});

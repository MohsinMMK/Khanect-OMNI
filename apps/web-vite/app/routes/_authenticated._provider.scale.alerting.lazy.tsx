// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/scale/alerting")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Alerting Rules"} description={"Manage alerting rules and notifications."} />
      </PageSurface>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/portal/analytics")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Portal Analytics"} description={"Portal usage and engagement analytics."} />
      </PageSurface>
  ),
});

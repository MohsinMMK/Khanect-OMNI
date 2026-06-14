// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/marketing/health-packages")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Health Packages"} description={"Manage health packages and promotions."} />
      </PageSurface>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/platform/deployments")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Deployments"} description={"Global deployment tracking."} />
      </PageSurface>
  ),
});

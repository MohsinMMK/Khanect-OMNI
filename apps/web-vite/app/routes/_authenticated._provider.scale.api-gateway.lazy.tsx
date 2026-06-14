// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/scale/api-gateway")({
  component: () => (
    <PageSurface>
        <PageHeader title={"API Gateway"} description={"Manage API gateway routes and policies."} />
      </PageSurface>
  ),
});

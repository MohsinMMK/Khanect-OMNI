// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/billing/preauth")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Pre-authorization"} description={"TPA API integration, status tracking."} />
      </PageSurface>
  ),
});

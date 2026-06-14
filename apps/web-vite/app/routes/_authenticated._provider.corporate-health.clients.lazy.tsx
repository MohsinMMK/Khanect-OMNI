// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/corporate-health/clients")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Corporate Clients"} description={"Corporate tie-ups and contracts."} />
      </PageSurface>
  ),
});

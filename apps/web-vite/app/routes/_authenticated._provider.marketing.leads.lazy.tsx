// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/marketing/leads")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Lead Tracking"} description={"Track and manage patient leads."} />
      </PageSurface>
  ),
});

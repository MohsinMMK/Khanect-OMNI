// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/compliance/jci")({
  component: () => (
    <PageSurface>
        <PageHeader title={"JCI Documentation"} description={"Manage JCI compliance documentation."} />
      </PageSurface>
  ),
});

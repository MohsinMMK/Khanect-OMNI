// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/group/onboarding")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Tenant Onboarding"} description={"New hospital setup, wizard, templates."} />
      </PageSurface>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/scale/sso")({
  component: () => (
    <PageSurface>
        <PageHeader title={"SSO Configurations"} description={"Manage single sign-on integrations."} />
      </PageSurface>
  ),
});

// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/scale/webhooks")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Webhooks"} description={"Manage webhook integrations."} />
      </PageSurface>
  ),
});

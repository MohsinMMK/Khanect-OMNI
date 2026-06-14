// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/marketing/email-campaigns")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Email Campaigns"} description={"Manage email marketing campaigns."} />
      </PageSurface>
  ),
});

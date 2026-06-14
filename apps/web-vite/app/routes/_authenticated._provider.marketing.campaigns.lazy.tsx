// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/marketing/campaigns")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Marketing Campaigns"} description={"Manage marketing campaigns and promotions."} />
      </PageSurface>
  ),
});

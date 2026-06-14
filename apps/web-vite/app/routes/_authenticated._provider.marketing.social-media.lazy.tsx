// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/marketing/social-media")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Social Media"} description={"Manage social media posts and campaigns."} />
      </PageSurface>
  ),
});

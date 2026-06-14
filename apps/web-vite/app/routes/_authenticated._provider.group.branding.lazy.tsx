// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/group/branding")({
  component: () => (
    <PageSurface>
        <PageHeader title={"White-label Branding"} description={"Logo, colors, domain, mobile app."} />
      </PageSurface>
  ),
});

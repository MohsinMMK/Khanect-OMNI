// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/marketing/landing-pages")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Landing Pages"} description={"Manage landing pages and conversions."} />
      </PageSurface>
  ),
});

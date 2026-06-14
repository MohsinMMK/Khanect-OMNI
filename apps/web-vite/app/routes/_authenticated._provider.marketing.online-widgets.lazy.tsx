// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/marketing/online-widgets")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Online Widgets"} description={"Manage online widgets and embeds."} />
      </PageSurface>
  ),
});

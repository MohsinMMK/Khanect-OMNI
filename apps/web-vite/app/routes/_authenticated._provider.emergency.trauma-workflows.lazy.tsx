// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/emergency/trauma-workflows")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Trauma Workflows"} description={"Manage trauma workflows and protocols."} />
      </PageSurface>
  ),
});

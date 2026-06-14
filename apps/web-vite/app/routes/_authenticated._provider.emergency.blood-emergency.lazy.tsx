// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/emergency/blood-emergency")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Blood Emergency"} description={"Manage blood emergency requests and inventory."} />
      </PageSurface>
  ),
});

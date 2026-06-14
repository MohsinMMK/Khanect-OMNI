// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/compliance/breach-response")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Breach Response"} description={"Manage data breach responses."} />
      </PageSurface>
  ),
});

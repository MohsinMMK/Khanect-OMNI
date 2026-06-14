// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/compliance/iso")({
  component: () => (
    <PageSurface>
        <PageHeader title={"ISO Documentation"} description={"Manage ISO compliance documentation."} />
      </PageSurface>
  ),
});

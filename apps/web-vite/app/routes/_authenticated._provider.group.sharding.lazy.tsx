// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/group/sharding")({
  component: () => (
    <PageSurface>
        <PageHeader title={"DB Sharding"} description={"Tenant-level sharding, migration, cleanup."} />
      </PageSurface>
  ),
});
